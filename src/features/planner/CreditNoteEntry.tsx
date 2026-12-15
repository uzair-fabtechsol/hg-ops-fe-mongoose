// IMPORTS
import { Check, Flag, Layers, Receipt, TrendingUp } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import BackButton from "@/components/common/BackButton";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { INVOICE_JOB_CHARGES } from "@/dummy-data/planner/supplierInvoices";
import type { CreditLine, SupplierInvoice } from "@/types/planner";
import type { AppTableColumn } from "@/types/ui";
import { getSuggestedDate } from "@/utils/date";
import { formatExactMoney, parseMoney } from "@/utils/format";

// TYPES
type CreditNoteEntryProps = {
  // Only invoices that are already allocated can have a credit note
  invoices: SupplierInvoice[];
  initialInvoiceNo?: string;
  onBack: () => void;
};

// HELPER FUNCTIONS
const toCents = (value: string) => Math.round(parseMoney(value) * 100);

const getStartLines = (invoiceNo: string): CreditLine[] =>
  (INVOICE_JOB_CHARGES[invoiceNo] ?? []).map(({ job, address, amount }) => ({
    job,
    address,
    original: amount,
    credit: "0.00",
  }));

// CMP CMP CMP
const CreditNoteEntry = ({
  invoices,
  initialInvoiceNo,
  onBack,
}: CreditNoteEntryProps) => {
  // VARS
  const [invoiceNo, setInvoiceNo] = useState(
    invoices.find(({ invoiceNo: no }) => no === initialInvoiceNo)?.invoiceNo ??
      invoices[0]?.invoiceNo ??
      "",
  );
  const [creditNoteNo, setCreditNoteNo] = useState("CN-3321");
  const [creditDate, setCreditDate] = useState(getSuggestedDate(0));
  const [creditNet, setCreditNet] = useState("");
  const [reason, setReason] = useState("");
  const [lines, setLines] = useState(() => getStartLines(invoiceNo));

  const invoice = invoices.find(({ invoiceNo: no }) => no === invoiceNo);
  const invoiceOptions = invoices.map(({ invoiceNo: no, supplier, net }) => ({
    value: no,
    label: `${no} · ${supplier} · ${formatExactMoney(net)}`,
  }));

  const netCents = toCents(creditNet);
  const splitCents = lines.reduce(
    (total, { credit }) => total + toCents(credit),
    0,
  );
  const invoiceCents = Math.round((invoice?.net ?? 0) * 100);

  let message = "Matches credit net.";
  if (netCents <= 0) message = "Enter the credit net above zero.";
  else if (splitCents !== netCents)
    message = `Split total must equal credit net (${formatExactMoney(netCents / 100)}).`;
  else if (netCents > invoiceCents)
    message = `A credit cannot be more than the invoice (${formatExactMoney(invoiceCents / 100)}).`;

  const isValid =
    message === "Matches credit net." && creditNoteNo.trim() !== "";

  const columns: AppTableColumn<CreditLine>[] = [
    {
      key: "job",
      label: "Job",
      render: ({ job, address }) => (
        <div className="flex flex-col">
          <span className="font-semibold">{job}</span>
          <span className="text-muted-foreground">{address}</span>
        </div>
      ),
    },
    {
      key: "original",
      label: "Original charge",
      align: "right",
      render: ({ original }) => formatExactMoney(original),
    },
    {
      key: "credit",
      label: "Credit (£)",
      align: "right",
      render: ({ job, credit }) => (
        <Input
          aria-label={`Credit for ${job}`}
          inputMode="decimal"
          className="ml-auto w-28 text-right"
          value={credit}
          onChange={(event) =>
            setLines((current) =>
              current.map((line) =>
                line.job === job
                  ? { ...line, credit: event.target.value }
                  : line,
              ),
            )
          }
        />
      ),
    },
  ];

  // FUNCTIONS
  const handleInvoiceChange = (value: string | null) => {
    const next = value ?? invoiceNo;

    setInvoiceNo(next);
    setLines(getStartLines(next));
  };

  // TODO: save the credit note and tell Accounts the refund is due, through the API
  const handleSave = () => {
    toast.add({
      type: "success",
      title: "Credit note recorded. Accounts are told the refund is due.",
    });
    onBack();
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} label="Back to Monday task" />

      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Record credit note"
        pageDescription="Always recorded against the original invoice and its jobs."
      />

      <div className="flex flex-col gap-4">
        <Alert variant="warning">
          <Flag />
          <AlertDescription>
            <b>Ownership to confirm with Accounts.</b> Credit notes are also
            described as an Accounts task. Shown here for the planner until
            confirmed.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          <div className="flex flex-col gap-4">
            {/* DIVIDER Credit note ------------------------- */}
            <SectionCard title="Credit note" icon={Receipt}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="credit-invoice">
                    Original invoice
                  </FieldLabel>
                  <Select
                    items={invoiceOptions}
                    value={invoiceNo}
                    onValueChange={handleInvoiceChange}
                  >
                    <SelectTrigger id="credit-invoice" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {invoiceOptions.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel htmlFor="credit-number">
                    Credit note number
                  </FieldLabel>
                  <Input
                    id="credit-number"
                    value={creditNoteNo}
                    onChange={(event) => setCreditNoteNo(event.target.value)}
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="credit-date">Credit date</FieldLabel>
                  <Input
                    id="credit-date"
                    type="date"
                    value={creditDate}
                    onChange={(event) => setCreditDate(event.target.value)}
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="credit-net">Credit net (£)</FieldLabel>
                  <Input
                    id="credit-net"
                    inputMode="decimal"
                    placeholder="e.g. 240.00"
                    value={creditNet}
                    onChange={(event) => setCreditNet(event.target.value)}
                  />
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="credit-reason">Reason</FieldLabel>
                  <Input
                    id="credit-reason"
                    placeholder="e.g. Returned unused slates"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                  />
                </Field>
              </div>
            </SectionCard>

            {/* DIVIDER Credit split ------------------------- */}
            <SectionCard
              title="Credit split across jobs"
              icon={Layers}
              action={
                <span className="text-muted-foreground">
                  split credits supported
                </span>
              }
            >
              <div className="flex flex-col gap-3">
                <AppTable columns={columns} data={lines} />
                <p className="text-right font-bold">
                  Split total {formatExactMoney(splitCents / 100)}
                </p>
                <p
                  className={
                    isValid ? "text-muted-foreground" : "text-destructive"
                  }
                >
                  {message}
                </p>
                <div className="flex flex-wrap justify-end gap-3">
                  <Button variant="outline" onClick={onBack}>
                    Cancel
                  </Button>
                  <Button
                    leftIcon={<Check />}
                    disabled={!isValid}
                    onClick={handleSave}
                  >
                    Save credit note
                  </Button>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* DIVIDER Effect ------------------------- */}
          <SectionCard title="Effect" icon={TrendingUp}>
            <div className="flex flex-col gap-3">
              <KeyValueList
                items={[
                  ...lines.map(({ job, credit }) => ({
                    label: `${job} materials`,
                    value: `−${formatExactMoney(toCents(credit) / 100)}`,
                  })),
                  {
                    label: `Invoice ${invoiceNo} balance`,
                    value: formatExactMoney((invoiceCents - splitCents) / 100),
                  },
                ]}
              />
              <p className="text-muted-foreground">
                Job costs reduce by the credited amounts. The original invoice
                stays on file and is never edited.
              </p>
            </div>
          </SectionCard>
        </div>

        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default CreditNoteEntry;
