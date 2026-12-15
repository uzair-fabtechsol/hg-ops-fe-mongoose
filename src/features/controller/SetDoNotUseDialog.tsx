// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert } from "lucide-react";
import { useForm } from "react-hook-form";

import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import { Button } from "@/components/ui/button";
import { DO_NOT_USE_SCHEMA } from "@/constants/doNotUse";
import type { DoNotUseValues } from "@/types/controller";

// TYPES
type SetDoNotUseDialogProps = {
  isOpen: boolean;
  // Scaffolds that are not flagged yet
  scaffoldOptions: { value: string; label: string }[];
  onClose: () => void;
  onSubmit: (values: DoNotUseValues) => void;
};

// CMP CMP CMP
const SetDoNotUseDialog = ({
  isOpen,
  scaffoldOptions,
  onClose,
  onSubmit,
}: SetDoNotUseDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DoNotUseValues>({
    resolver: zodResolver(DO_NOT_USE_SCHEMA),
    values: { scaffold: scaffoldOptions[0]?.value ?? "", reason: "" },
  });

  // FUNCTIONS
  const handleClose = () => {
    reset();
    onClose();
  };

  const handleValidSubmit = (values: DoNotUseValues) => {
    onSubmit(values);
    handleClose();
  };

  // JSX JSX JSX
  return (
    <AppDialog
      open={isOpen}
      onClose={handleClose}
      variant="danger"
      title="Set Do Not Use"
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <Button
          type="submit"
          variant="destructive"
          leftIcon={<TriangleAlert />}
        >
          Set Do Not Use
        </Button>
      }
    >
      <FormSelectField
        control={control}
        name="scaffold"
        label="Scaffold"
        options={scaffoldOptions}
        error={errors.scaffold?.message}
      />

      <FormInputField
        control={control}
        name="reason"
        label="Reason (audited) *"
        placeholder="e.g. Damaged after high winds"
        error={errors.reason?.message}
      />
    </AppDialog>
  );
};

export default SetDoNotUseDialog;
