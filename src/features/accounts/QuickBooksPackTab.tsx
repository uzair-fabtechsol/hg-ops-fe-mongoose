// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
  Check,
  Download,
  FileText,
  Layers,
  Lock,
  Receipt,
  Settings,
} from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import EmptyState from "@/components/common/EmptyState";
import FormCheckboxGroupField from "@/components/common/FormCheckboxGroupField";
import FormSelectField from "@/components/common/FormSelectField";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { getQuickBooksSchema } from "@/constants/accounts";
import { SCAFFOLD_BATCH_STATUS } from "@/dummy-data/accounts/scaffoldingInvoice";
import {
  BILLING_BATCH_NAME,
  BILLING_LINES,
} from "@/dummy-data/controller/weeklyBilling";
import type { QuickBooksValues } from "@/types/accounts";
import type { BillingLine } from "@/types/controller";
import type { AppTableColumn } from "@/types/ui";
import { downloadTextFile } from "@/utils/file";
import { formatExactMoney } from "@/utils/format";

// TYPES
type VatTreatment = QuickBooksValues["vatTreatment"];

// CONSTANTS
const SELLER = "HG Scaffolding Ltd (VAT GB 987 6543 21)";
const CUSTOMER = "Houston Group Roofing";
const APPROVED_BY = "Director";

const VAT_OPTIONS: { value: VatTreatment; label: string; rate: number }[] = [
  { value: "20", label: "Standard rate 20%", rate: 20 },
  { value: "reverse-charge", label: "Domestic reverse charge (0%)", rate: 0 },
  { value: "0", label: "Zero rated", rate: 0 },
];

const CHECKLIST = [
  {
    id: "invoice-raised",
    title: "Sales invoice raised in QuickBooks",
    description: "HG Scaffolding Ltd to Houston Group",
  },
  { id: "pack-attached", title: "Pack and certificates attached" },
  { id: "customer-notified", title: "Houston Group accounts notified" },
];

// HELPER FUNCTIONS
const getClientRef = ({ isExternal, source }: BillingLine) =>
  isExternal ? "Standalone" : source;

const getDescription = ({ site }: BillingLine) => `Scaffold, ${site}`;

const COLUMNS: AppTableColumn<BillingLine>[] = [
  { key: "scaffold", label: "Scaffold" },
  {
    key: "site",
    label: "Description",
    render: (line) => getDescription(line),
  },
  {
    key: "source",
    label: "Client ref",
    render: (line) => getClientRef(line),
  },
  {
    key: "value",
    label: "Net",
    align: "right",
    render: ({ value }) => formatExactMoney(value),
  },
];

// CMP CMP CMP
const QuickBooksPackTab = () => {
  // VARS
  const [isRaised, setIsRaised] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<QuickBooksValues>({
    resolver: zodResolver(getQuickBooksSchema(CHECKLIST[0])),
    defaultValues: { vatTreatment: "20", checks: [] },
  });
  const vatTreatment = useWatch({ control, name: "vatTreatment" });

  const isApproved = SCAFFOLD_BATCH_STATUS === "approved";
  const vatRate =
    VAT_OPTIONS.find(({ value }) => value === vatTreatment)?.rate ?? 0;
  const net = BILLING_LINES.reduce((sum, { value }) => sum + value, 0);
  const vat = Math.round(net * vatRate) / 100;

  // FUNCTIONS
  const handleCopyLines = async () => {
    const text = BILLING_LINES.map(
      (line) =>
        `${line.scaffold}\t${getDescription(line)}\t${line.value.toFixed(2)}`,
    ).join("\n");

    try {
      await navigator.clipboard.writeText(text);
      toast.add({ type: "success", title: "Lines copied" });
    } catch {
      toast.add({
        type: "warning",
        title: "Could not copy the lines. Copy them from the table instead.",
      });
    }
  };

  const handleDownloadCsv = () => {
    const rows = BILLING_LINES.map((line) =>
      [
        line.scaffold,
        `"${getDescription(line)}"`,
        getClientRef(line),
        line.value.toFixed(2),
      ].join(","),
    );

    downloadTextFile(
      `${BILLING_BATCH_NAME}-lines.csv`,
      `Scaffold,Description,ClientRef,Net\n${rows.join("\n")}\n`,
      "text/csv",
    );
    toast.add({ type: "success", title: "Lines CSV downloaded" });
  };

  const handleDownloadPack = () => {
    const rows = BILLING_LINES.map(
      ({ scaffold, site, value }) =>
        `<tr><td>${scaffold}</td><td>${site}</td><td align="right">${formatExactMoney(value)}</td></tr>`,
    ).join("");

    downloadTextFile(
      `${BILLING_BATCH_NAME}-pack.html`,
      `<!doctype html><meta charset="utf-8"><title>${BILLING_BATCH_NAME}</title><body style="font-family:Arial;max-width:760px;margin:30px auto"><h1>HG Scaffolding Ltd to ${CUSTOMER}</h1><p>Batch ${BILLING_BATCH_NAME}. Approved by ${APPROVED_BY}.</p><table border="1" cellpadding="8" style="border-collapse:collapse;width:100%"><tr><th>Scaffold</th><th>Site</th><th>Net</th></tr>${rows}<tr><td colspan="2" align="right">Net</td><td align="right">${formatExactMoney(net)}</td></tr><tr><td colspan="2" align="right">VAT ${vatRate}%</td><td align="right">${formatExactMoney(vat)}</td></tr><tr><td colspan="2" align="right"><b>Total</b></td><td align="right"><b>${formatExactMoney(net + vat)}</b></td></tr></table></body>`,
      "text/html",
    );
    toast.add({ type: "success", title: "Pack downloaded" });
  };

  // TODO: mark the batch as invoiced through the API once the backend is available
  const handleMarkRaised = () => {
    setIsRaised(true);
    toast.add({
      type: "success",
      title: "Marked as invoice raised. The scaffolds are now billed.",
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="QuickBooks hand-off pack"
        pageDescription="Raise the sales invoice in QuickBooks by hand. No API integration in Phase 1."
        pageHeaderRightSection={
          isApproved && <StatusBadge label="Director approved" tone="success" />
        }
      />

      {!isApproved ? (
        <EmptyState
          icon={Lock}
          title="No approved batch to invoice"
          description="The pack opens once a director approves the weekly batch."
          action={
            <Button to="?tab=scaffolding-invoice" variant="outline">
              Back to the batch
            </Button>
          }
        />
      ) : (
        <form
          onSubmit={handleSubmit(handleMarkRaised)}
          noValidate
          className="flex flex-col gap-4"
        >
          {isRaised && (
            <Alert variant="success">
              <Check />
              <AlertDescription>
                <b>Invoice raised.</b> The scaffolds in {BILLING_BATCH_NAME} are
                now billed.
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
            <div className="flex flex-col gap-4">
              {/* DIVIDER Invoice header ------------------------- */}
              <SectionCard title="Invoice header" icon={Receipt}>
                <KeyValueList
                  items={[
                    { label: "From", value: SELLER },
                    { label: "To (customer)", value: CUSTOMER },
                    { label: "Batch", value: BILLING_BATCH_NAME },
                    { label: "Approved by", value: APPROVED_BY },
                    { label: "Scaffolds", value: BILLING_LINES.length },
                  ]}
                />
              </SectionCard>

              {/* DIVIDER Invoice lines ------------------------- */}
              <SectionCard
                title="Invoice lines"
                icon={Layers}
                action={
                  <Button
                    variant="outline"
                    leftIcon={<FileText />}
                    onClick={handleCopyLines}
                  >
                    Copy lines
                  </Button>
                }
              >
                <AppTable columns={COLUMNS} data={BILLING_LINES} />
              </SectionCard>
            </div>

            <div className="flex flex-col gap-4">
              {/* DIVIDER Tax treatment ------------------------- */}
              <SectionCard title="Tax treatment" icon={Settings}>
                <div className="flex flex-col gap-4">
                  <FormSelectField
                    control={control}
                    name="vatTreatment"
                    label="VAT treatment"
                    options={VAT_OPTIONS}
                  />

                  <KeyValueList
                    items={[
                      { label: "Net", value: formatExactMoney(net) },
                      { label: "VAT", value: formatExactMoney(vat) },
                      { label: "Total", value: formatExactMoney(net + vat) },
                    ]}
                  />
                </div>
              </SectionCard>

              {/* DIVIDER Checklist ------------------------- */}
              <SectionCard title="Checklist" icon={Check}>
                <FormCheckboxGroupField
                  control={control}
                  name="checks"
                  label="Checklist"
                  isLabelHidden
                  options={CHECKLIST.map(({ id, title, description }) => ({
                    value: id,
                    label: title,
                    description,
                  }))}
                  error={errors.checks?.message}
                />
              </SectionCard>

              {/* DIVIDER Downloads ------------------------- */}
              <SectionCard title="Downloads" icon={Download}>
                <div className="flex flex-col gap-3">
                  <Button
                    variant="outline"
                    leftIcon={<Download />}
                    onClick={handleDownloadPack}
                  >
                    Hand-off pack (HTML)
                  </Button>
                  <Button
                    variant="outline"
                    leftIcon={<Download />}
                    onClick={handleDownloadCsv}
                  >
                    Lines (CSV)
                  </Button>
                  <Button
                    type="submit"
                    leftIcon={<Check />}
                    disabled={isRaised}
                  >
                    Mark invoice raised
                  </Button>
                </div>
              </SectionCard>
            </div>
          </div>
        </form>
      )}
    </PageFlexCol>
  );
};

export default QuickBooksPackTab;
