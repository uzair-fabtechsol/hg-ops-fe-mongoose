// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardList } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  VISIT_SUMMARY_DEFAULTS,
  VISIT_SUMMARY_SCHEMA,
} from "@/constants/operativeJob";
import type {
  VisitSummaryDialogProps,
  VisitSummaryValues,
} from "@/types/operative";

// Adds the summary of this visit, or changes it when one is saved
// CMP
const VisitSummaryDialog = ({
  open,
  summary,
  onClose,
  onSubmit,
  isPending,
}: VisitSummaryDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VisitSummaryValues>({
    resolver: zodResolver(VISIT_SUMMARY_SCHEMA),
    values: summary ? { summary } : VISIT_SUMMARY_DEFAULTS,
  });
  const isEdit = summary !== null;

  // FUNCTIONS
  const handleClose = () => {
    reset();
    onClose();
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={ClipboardList}
      title={isEdit ? "Edit visit summary" : "Add visit summary"}
      description="What was done on this visit."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <AppButton type="submit" disabled={isPending}>
          {isEdit ? "Save changes" : "Add summary"}
        </AppButton>
      }
    >
      <FormTextareaField
        control={control}
        name="summary"
        label="Summary *"
        placeholder="Type what was done on this visit..."
        error={errors.summary?.message}
      />
    </AppDialog>
  );
};

export default VisitSummaryDialog;
