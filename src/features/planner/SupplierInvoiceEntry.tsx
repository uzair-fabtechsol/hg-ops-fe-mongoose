// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Receipt, Shield, TriangleAlert } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import BackButton from "@/components/common/BackButton";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { VAT_RATE } from "@/constants/privateJob";
import {
  SUPPLIER_INVOICE_SCHEMA,
  SUPPLIERS,
} from "@/constants/supplierInvoice";
import type { SupplierInvoice, SupplierInvoiceValues } from "@/types/planner";
import { addDays, toInputDate } from "@/utils/date";

// TYPES
type SupplierInvoiceEntryProps = {
  invoices: SupplierInvoice[];
  // Invoice from the list that is waiting to be entered, its details are filled in
  initial?: SupplierInvoice;
  onBack: () => void;
  onSave: (values: SupplierInvoiceValues) => void;
  // Opens an invoice that was already entered
  onOpenExisting: (invoiceNo: string) => void;
};

// CONSTANTS
const SUPPLIER_OPTIONS = SUPPLIERS.map((value) => ({ value, label: value }));

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const RULES = [
  "Duplicate check: same supplier and invoice number is refused",
  "Entered manually. No AI invoice reading in Phase 1",
  "Next step splits the net amount across jobs",
];

const PAYMENT_DAYS = 30;

// HELPER FUNCTIONS
// Turns a list date like "16 Oct" into an <input type="date"> value, for the sample year
const toInputValue = (shortDate: string) => {
  const [day, month] = shortDate.split(" ");

  return `2026-${String(MONTHS.indexOf(month) + 1).padStart(2, "0")}-${day.padStart(2, "0")}`;
};

// CMP CMP CMP
const SupplierInvoiceEntry = ({
  invoices,
  initial,
  onBack,
  onSave,
  onOpenExisting,
}: SupplierInvoiceEntryProps) => {
  // VARS
  const invoiceDate = initial ? toInputValue(initial.date) : "";

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SupplierInvoiceValues>({
    resolver: zodResolver(SUPPLIER_INVOICE_SCHEMA),
    defaultValues: {
      supplier: initial?.supplier ?? SUPPLIERS[0],
      invoiceNo: initial?.invoiceNo ?? "",
      invoiceDate,
      dueDate: invoiceDate
        ? toInputDate(addDays(new Date(invoiceDate), PAYMENT_DAYS))
        : "",
      net: initial ? initial.net.toFixed(2) : "",
      vat: initial ? (initial.net * VAT_RATE).toFixed(2) : "",
      notes: "",
    },
  });

  const supplier = useWatch({ control, name: "supplier" });
  const invoiceNo = useWatch({ control, name: "invoiceNo" });

  // The same supplier and invoice number can only be entered once
  const duplicate = invoices.find(
    (invoice) =>
      invoice.state !== "not-entered" &&
      invoice.supplier === supplier &&
      invoice.invoiceNo.toUpperCase() === invoiceNo.trim().toUpperCase(),
  );

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} label="Back to Monday task" />

      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Enter supplier invoice"
        pageDescription="Type the details from the paper or PDF invoice. Each invoice is entered once."
      />

      <div className="flex flex-col gap-4">
        {duplicate && (
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertDescription>
              <b>Duplicate refused.</b> {duplicate.supplier} invoice{" "}
              {duplicate.invoiceNo} was already entered ({duplicate.enteredBy}).
              <Button
                variant="link"
                className="ml-1 h-auto p-0"
                onClick={() => onOpenExisting(duplicate.invoiceNo)}
              >
                Open existing invoice
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
          {/* DIVIDER Invoice details ------------------------- */}
          <SectionCard title="Invoice details" icon={Receipt}>
            <form
              onSubmit={handleSubmit(onSave)}
              noValidate
              className="flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormSelectField
                  control={control}
                  name="supplier"
                  label="Supplier"
                  options={SUPPLIER_OPTIONS}
                  error={errors.supplier?.message}
                />

                <FormInputField
                  control={control}
                  name="invoiceNo"
                  label="Invoice number"
                  placeholder="e.g. LRS-77455"
                  error={errors.invoiceNo?.message}
                />

                <FormInputField
                  control={control}
                  name="invoiceDate"
                  label="Invoice date"
                  type="date"
                  error={errors.invoiceDate?.message}
                />

                <FormInputField
                  control={control}
                  name="dueDate"
                  label="Due date"
                  type="date"
                  error={errors.dueDate?.message}
                />

                <FormInputField
                  control={control}
                  name="net"
                  label="Net (£)"
                  inputMode="decimal"
                  placeholder="e.g. 2310.40"
                  error={errors.net?.message}
                />

                <FormInputField
                  control={control}
                  name="vat"
                  label="VAT (£)"
                  inputMode="decimal"
                  placeholder="e.g. 462.08"
                  error={errors.vat?.message}
                />

                <FormInputField
                  control={control}
                  name="notes"
                  label="Notes"
                  placeholder="Optional"
                  fieldClassName="sm:col-span-2"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-3">
                <Button type="button" variant="outline" onClick={onBack}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  leftIcon={<Check />}
                  disabled={!!duplicate}
                >
                  Save &amp; allocate
                </Button>
              </div>
            </form>
          </SectionCard>

          {/* DIVIDER Rules ------------------------- */}
          <SectionCard title="Rules" icon={Shield}>
            <div className="flex flex-col gap-3">
              {RULES.map((rule) => (
                <label key={rule} className="flex items-start gap-3">
                  <Checkbox checked disabled className="mt-0.5" />
                  <span>{rule}</span>
                </label>
              ))}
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

export default SupplierInvoiceEntry;
