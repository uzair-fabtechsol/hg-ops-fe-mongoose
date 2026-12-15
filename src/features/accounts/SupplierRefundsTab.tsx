// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, List, Receipt } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import AppTable from "@/components/common/AppTable";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { toast } from "@/components/ui/toast";
import {
  CREDIT_NOTE_SCHEMA,
  PENNY_TOLERANCE,
} from "@/constants/supplierRefund";
import {
  INITIAL_CREDITS,
  SPLIT_JOBS,
  SUPPLIER_BILLS,
} from "@/dummy-data/accounts/supplierRefunds";
import { cn } from "@/lib/utils";
import type {
  CreditNoteValues,
  RefundValues,
  SupplierCredit,
} from "@/types/accounts";
import type { AppTableColumn } from "@/types/ui";
import { formatShortDate } from "@/utils/date";
import { formatExactMoney, parseMoney } from "@/utils/format";

import RecordRefundDialog from "./RecordRefundDialog";

// TYPES
type SplitRow = (typeof SPLIT_JOBS)[number] & { index: number };

// CONSTANTS
// Sample "today" for new credit notes and refunds
const TODAY = "20 Oct";

const DEFAULT_VALUES: CreditNoteValues = {
  bill: SUPPLIER_BILLS[0].value,
  creditNumber: "CN-3321",
  creditDate: "2026-10-19",
  amount: "240.00",
  reason: "Returned unused slates",
  splits: ["150.00", "90.00"],
};

const EMPTY_VALUES: CreditNoteValues = {
  bill: SUPPLIER_BILLS[0].value,
  creditNumber: "",
  creditDate: "",
  amount: "",
  reason: "",
  splits: SPLIT_JOBS.map(() => ""),
};

const SPLIT_ROWS: SplitRow[] = SPLIT_JOBS.map((row, index) => ({
  ...row,
  index,
}));

// CMP CMP CMP
const SupplierRefundsTab = () => {
  // VARS
  const [credits, setCredits] = useState(INITIAL_CREDITS);
  const [refundId, setRefundId] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreditNoteValues>({
    resolver: zodResolver(CREDIT_NOTE_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  const amount = parseMoney(useWatch({ control, name: "amount" }));
  const splitTotal = (useWatch({ control, name: "splits" }) ?? []).reduce(
    (sum, value) => sum + parseMoney(value),
    0,
  );
  const isSplitValid = Math.abs(splitTotal - amount) < PENNY_TOLERANCE;

  // FUNCTIONS
  // TODO: save the credit note through the API once the backend is available
  const onSubmit = (values: CreditNoteValues) => {
    const bill = SUPPLIER_BILLS.find(({ value }) => value === values.bill);

    setCredits((current) => [
      {
        id: values.creditNumber,
        supplier: bill?.supplier ?? values.bill,
        ref: values.bill,
        amount: parseMoney(values.amount),
        reason: values.reason,
        date: formatShortDate(values.creditDate),
        status: "open",
      },
      ...current,
    ]);
    toast.add({
      type: "success",
      title: "Credit note recorded. Refund now tracked.",
    });
    reset(EMPTY_VALUES);
  };

  // TODO: save the refund through the API once the backend is available
  const handleRecordRefund = ({ reference }: RefundValues) => {
    setCredits((current) =>
      current.map((credit) =>
        credit.id === refundId
          ? {
              ...credit,
              status: "refunded",
              refund: {
                reference: reference.trim() || "Received",
                date: TODAY,
              },
            }
          : credit,
      ),
    );
    toast.add({ type: "success", title: "Refund recorded" });
  };

  const splitColumns: AppTableColumn<SplitRow>[] = [
    {
      key: "job",
      label: "Job",
      render: ({ job, site }) => (
        <div className="flex flex-col">
          <span className="font-semibold">{job}</span>
          <span className="text-muted-foreground">{site}</span>
        </div>
      ),
    },
    {
      key: "originalCharge",
      label: "Original charge",
      align: "right",
      render: ({ originalCharge }) => formatExactMoney(originalCharge),
    },
    {
      key: "credit",
      label: "Credit (£)",
      align: "right",
      render: ({ job, index }) => (
        <FormInputField
          control={control}
          name={`splits.${index}`}
          label={`Credit for ${job}`}
          isLabelHidden
          inputMode="decimal"
          className="text-right"
          fieldClassName="ml-auto w-28"
        />
      ),
    },
  ];

  const getDescription = ({
    date,
    reason,
    ref,
    status,
    refund,
  }: SupplierCredit) =>
    [
      date,
      reason,
      ref,
      status === "refunded" && refund
        ? `refunded ${refund.date} (${refund.reference})`
        : null,
    ]
      .filter(Boolean)
      .join(" · ");

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Supplier refunds"
        pageDescription="Record each credit note against the original supplier bill. If it covers more than one job, split it."
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
        {/* DIVIDER New credit note ------------------------- */}
        <SectionCard title="New credit note" icon={Receipt}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FormSelectField
                  control={control}
                  name="bill"
                  label="Original supplier bill"
                  options={SUPPLIER_BILLS}
                  error={errors.bill?.message}
                />
              </div>

              <FormInputField
                control={control}
                name="creditNumber"
                label="Credit note number"
                error={errors.creditNumber?.message}
              />

              <FormInputField
                control={control}
                name="creditDate"
                label="Credit date"
                type="date"
                error={errors.creditDate?.message}
              />

              <FormInputField
                control={control}
                name="amount"
                label="Credit amount (£)"
                inputMode="decimal"
                leftIcon={<span className="font-bold">£</span>}
                error={errors.amount?.message}
              />

              <FormInputField control={control} name="reason" label="Reason" />
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-semibold">Split across jobs</h3>
              <AppTable columns={splitColumns} data={SPLIT_ROWS} />
              <div className="flex items-center justify-end gap-6 border-t pt-3">
                <span className="font-bold">Split total</span>
                <span className="text-lg font-bold">
                  {formatExactMoney(splitTotal)}
                </span>
              </div>
              <p
                className={cn(
                  "text-muted-foreground",
                  !isSplitValid && "font-semibold text-destructive",
                )}
              >
                {isSplitValid
                  ? "Matches the credit amount."
                  : `The split must equal the credit amount (${formatExactMoney(amount)}).`}
              </p>
            </div>

            <div>
              <Button
                type="submit"
                leftIcon={<Check />}
                disabled={!isSplitValid}
              >
                Save credit note
              </Button>
            </div>
          </form>
        </SectionCard>

        {/* DIVIDER Recorded credit notes ------------------------- */}
        <SectionCard title="Recorded credit notes" icon={List}>
          <ItemGroup className="gap-0">
            {credits.map((credit, index) => (
              <div key={credit.id}>
                {index > 0 && <ItemSeparator />}
                <Item className="px-0 py-2">
                  <ItemContent className="gap-0.5">
                    <ItemTitle className="font-semibold">
                      {credit.id} · {credit.supplier}
                    </ItemTitle>
                    <ItemDescription>{getDescription(credit)}</ItemDescription>
                  </ItemContent>

                  <ItemActions className="flex-col items-end gap-1.5">
                    <b>{formatExactMoney(credit.amount)}</b>
                    {credit.status === "open" ? (
                      <Button onClick={() => setRefundId(credit.id)}>
                        Record refund
                      </Button>
                    ) : (
                      <StatusBadge label="Refunded" tone="success" />
                    )}
                  </ItemActions>
                </Item>
              </div>
            ))}
          </ItemGroup>
        </SectionCard>
      </div>

      <p className="text-muted-foreground">
        Credit notes stay linked to the original bill and its jobs, so the cost
        of each job is corrected.
      </p>

      <RecordRefundDialog
        credit={credits.find(({ id }) => id === refundId)}
        onClose={() => setRefundId(null)}
        onSubmit={handleRecordRefund}
      />
    </PageFlexCol>
  );
};

export default SupplierRefundsTab;
