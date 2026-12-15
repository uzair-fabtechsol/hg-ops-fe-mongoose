// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Tag } from "lucide-react";
import { useForm } from "react-hook-form";

import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import { Button } from "@/components/ui/button";
import { SOR_SECTION_OPTIONS, getSorEntrySchema } from "@/constants/sor";
import type { SorEntry, SorEntryValues } from "@/types/admin";
import { toInputDate } from "@/utils/date";

// TYPES
type SorEntryDialogProps = {
  open: boolean;
  // The entry whose price is updated, null when a new entry is added
  entry: SorEntry | null;
  existingEntries: SorEntry[];
  onClose: () => void;
  onSubmit: (values: SorEntryValues) => void;
};

// Form to add a SOR entry or update the price of an existing one
// NOTE: the parent gives this component a key per entry so the form starts with that entry's values
// CMP CMP CMP
const SorEntryDialog = ({
  open,
  entry,
  existingEntries,
  onClose,
  onSubmit,
}: SorEntryDialogProps) => {
  // VARS
  const isNewEntry = entry === null;

  const defaultValues: SorEntryValues = {
    code: "",
    description: "",
    unit: entry?.unit ?? "m²",
    rate: entry?.rate === null || !entry ? "" : String(entry.rate),
    section: entry?.section ?? SOR_SECTION_OPTIONS[0].value,
    effectiveFrom: toInputDate(new Date()),
  };

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<SorEntryValues>({
    resolver: zodResolver(getSorEntrySchema(isNewEntry)),
    defaultValues,
  });

  // FUNCTIONS
  const handleClose = () => {
    reset(defaultValues);
    onClose();
  };

  const handleValidSubmit = (values: SorEntryValues) => {
    const code = values.code.trim();

    const isCodeTaken = existingEntries.some(
      (existing) => existing.code.toLowerCase() === code.toLowerCase(),
    );
    if (isNewEntry && isCodeTaken) {
      setError("code", {
        message: `Code ${code} already exists. Update its price instead.`,
      });
      return;
    }

    onSubmit({ ...values, code: isNewEntry ? code : (entry?.code ?? "") });
    handleClose();
  };

  // JSX JSX JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={Tag}
      title={isNewEntry ? "Add SOR entry" : "Update price"}
      description={
        isNewEntry ? "New code in the LBS 2026 rate set." : entry.code
      }
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={<Button type="submit">Save price</Button>}
    >
      {!isNewEntry && (
        <p className="text-muted-foreground">{entry.description}</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {isNewEntry && (
          <>
            <FormInputField
              control={control}
              name="code"
              label="Code"
              error={errors.code?.message}
              fieldClassName="sm:col-span-2"
            />

            <FormInputField
              control={control}
              name="description"
              label="Description"
              error={errors.description?.message}
              fieldClassName="sm:col-span-2"
            />
          </>
        )}

        <FormInputField
          control={control}
          name="unit"
          label="Unit"
          error={errors.unit?.message}
        />

        <FormInputField
          control={control}
          name="rate"
          label="Rate (£)"
          inputMode="decimal"
          error={errors.rate?.message}
        />

        <FormSelectField
          control={control}
          name="section"
          label="Section"
          options={SOR_SECTION_OPTIONS}
          error={errors.section?.message}
        />

        <FormInputField
          control={control}
          name="effectiveFrom"
          label="Effective from"
          type="date"
          error={errors.effectiveFrom?.message}
        />
      </div>

      <p className="text-muted-foreground">
        Prices apply to jobs priced from the effective date. Jobs already priced
        keep their price. Audited.
      </p>
    </AppDialog>
  );
};

export default SorEntryDialog;
