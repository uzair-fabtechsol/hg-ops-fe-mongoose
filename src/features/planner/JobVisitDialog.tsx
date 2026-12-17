// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarPlus } from "lucide-react";
import { useMemo } from "react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  getJobVisitSchema,
  JOB_VISIT_FORM_DEFAULT_VALUES,
} from "@/constants/jobVisit";
import { useCreateJobVisit } from "@/hooks/useJobVisitHook";
import type { CreateJobVisitRequestBody } from "@/response-types/jobVisitResponseType";
import type { JobVisitDialogProps, JobVisitValues } from "@/types/planner";

// Creates a planned visit for an allocated job. The visit takes the job's gang.
// CMP
const JobVisitDialog = ({ job, open, onClose }: JobVisitDialogProps) => {
  // VARS
  const schema = useMemo(() => getJobVisitSchema(job), [job]);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<
    JobVisitValues,
    unknown,
    Omit<CreateJobVisitRequestBody, "jobId">
  >({
    resolver: zodResolver(schema),
    defaultValues: JOB_VISIT_FORM_DEFAULT_VALUES,
  });
  const { mutate: createJobVisit, isPending } = useCreateJobVisit();

  // FUNCTIONS
  const handleValidSubmit = (
    body: Omit<CreateJobVisitRequestBody, "jobId">,
  ) => {
    createJobVisit({ jobId: job._id, ...body }, { onSuccess: onClose });
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={CalendarPlus}
      title="Create job visit"
      description="Plan a visit by the job's gang."
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isPending}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isPending}>
          Create visit
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="visitDate"
        label="Visit date"
        type="date"
        error={errors.visitDate?.message}
      />

      <FormTextareaField
        control={control}
        name="notes"
        label="Notes (optional)"
        rows={3}
        placeholder="e.g. Ring the tenant before arriving"
        error={errors.notes?.message}
      />
    </AppDialog>
  );
};

export default JobVisitDialog;
