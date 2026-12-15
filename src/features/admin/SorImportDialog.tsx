// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Upload } from "lucide-react";
import { useForm } from "react-hook-form";

import AppDialog from "@/components/common/AppDialog";
import FormFileField from "@/components/common/FormFileField";
import FormSelectField from "@/components/common/FormSelectField";
import { Button } from "@/components/ui/button";
import {
  SOR_DUPLICATE_OPTIONS,
  SOR_IMPORT_RATE_SET_OPTIONS,
  SOR_IMPORT_SCHEMA,
} from "@/constants/sor";
import type { SorImportValues } from "@/types/admin";

// TYPES
type SorImportDialogProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: SorImportValues) => void;
};

// CONSTANTS
const DEFAULT_VALUES = {
  rateSet: SOR_IMPORT_RATE_SET_OPTIONS[0].value,
  duplicates: SOR_DUPLICATE_OPTIONS[0].value,
} as SorImportValues;

// Form to import a SOR price list from a CSV or Excel file
// CMP CMP CMP
const SorImportDialog = ({ open, onClose, onSubmit }: SorImportDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SorImportValues>({
    resolver: zodResolver(SOR_IMPORT_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  const handleClose = () => {
    reset(DEFAULT_VALUES);
    onClose();
  };

  const handleValidSubmit = (values: SorImportValues) => {
    onSubmit(values);
    handleClose();
  };

  // JSX JSX JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={Upload}
      title="Import SOR price list"
      description="Upload a CSV or Excel file."
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={<Button type="submit">Import</Button>}
    >
      <p className="text-muted-foreground">
        Required columns: code, description, unit, rate.
      </p>

      <FormSelectField
        control={control}
        name="rateSet"
        label="Contract / rate set"
        options={SOR_IMPORT_RATE_SET_OPTIONS}
        error={errors.rateSet?.message}
      />

      <FormFileField
        control={control}
        name="file"
        label="Price list file"
        accept=".csv,.xlsx,.xls"
        error={errors.file?.message}
      />

      <FormSelectField
        control={control}
        name="duplicates"
        label="If a code already exists"
        options={SOR_DUPLICATE_OPTIONS}
        error={errors.duplicates?.message}
      />
    </AppDialog>
  );
};

export default SorImportDialog;
