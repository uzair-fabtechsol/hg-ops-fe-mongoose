// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarPlus, PencilLine } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  getVisitDateWarning,
  JOB_VISIT_FORM_DEFAULT_VALUES,
  getJobVisitSchema,
} from "@/constants/jobVisit";
import { useCreateJobVisit, useUpdateJobVisit } from "@/hooks/useJobVisitHook";
import type {
  JobVisitResponseData,
  UpdateJobVisitRequestBody,
} from "@/response-types/jobVisitResponseType";
import { toInputDate } from "@/utils/date";
import type {
  JobVisitBody,
  JobVisitDialogProps,
  JobVisitValues,
} from "@/types/planner";

import JobVisitVariationField from "./JobVisitVariationField";

// HELPER FUNCTIONS
const getFormValues = (visit: JobVisitResponseData): JobVisitValues => ({
  title: visit.title,
  visitDate: visit.visitDate.slice(0, 10),
  notes: visit.notes ?? "",
  // NOTE: fixed when the visit is created, so it is not edited
  variationId: "",
});

// Only the changed fields are sent. Emptying the notes clears them with null.
const getUpdateBody = (
  { title, visitDate, notes }: JobVisitBody,
  visit: JobVisitResponseData,
) => {
  const update: UpdateJobVisitRequestBody = {};

  if (title !== visit.title) update.title = title;
  if (visitDate !== visit.visitDate.slice(0, 10)) update.visitDate = visitDate;
  if ((notes ?? null) !== visit.notes) update.notes = notes ?? null;

  return update;
};

// Creates a planned visit for an allocated job (the visit takes the job's gang), or changes a planned visit
// CMP
const JobVisitDialog = ({
  job,
  visit,
  initialVariation,
  open,
  onClose,
}: JobVisitDialogProps) => {
  // VARS
  const isEditing = Boolean(visit);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<JobVisitValues, unknown, JobVisitBody>({
    resolver: zodResolver(getJobVisitSchema(visit?.visitDate.slice(0, 10))),
    defaultValues: visit
      ? getFormValues(visit)
      : {
          ...JOB_VISIT_FORM_DEFAULT_VALUES,
          variationId: initialVariation?.value ?? "",
        },
  });
  const visitDate = useWatch({ control, name: "visitDate" });
  const dateWarning = getVisitDateWarning(job, visitDate);
  const { mutate: createJobVisit, isPending: isCreating } = useCreateJobVisit();
  const { mutate: updateJobVisit, isPending: isUpdating } = useUpdateJobVisit();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleValidSubmit = (body: JobVisitBody) => {
    if (visit) {
      const update = getUpdateBody(body, visit);
      // The API rejects an update with nothing in it
      if (Object.keys(update).length === 0) {
        onClose();
        return;
      }

      updateJobVisit(
        { jobVisitId: visit._id, body: update },
        { onSuccess: onClose },
      );
      return;
    }

    if (!job) return;
    const { variationId, ...fields } = body;
    createJobVisit(
      {
        jobId: job._id,
        ...fields,
        ...(variationId && {
          variationDetails: { isVariationVisit: true, variationId },
        }),
      },
      { onSuccess: onClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={isEditing ? PencilLine : CalendarPlus}
      title={isEditing ? "Edit job visit" : "Create job visit"}
      description={
        isEditing
          ? "Change this planned visit."
          : "Plan a visit by the job's gang."
      }
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Create visit"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="title"
        label="Title"
        placeholder="e.g. Strip and replace tiles"
        error={errors.title?.message}
      />

      <FormInputField
        control={control}
        name="visitDate"
        label="Visit date"
        type="date"
        min={toInputDate(new Date())}
        error={errors.visitDate?.message}
      />

      {/* NOTE: a warning only, the visit can still be saved */}
      {dateWarning && (
        <AppAlert
          variant="danger"
          title={dateWarning}
          description="You can still save the visit, but it will be marked as out of range."
        />
      )}

      {!isEditing && job && (
        <JobVisitVariationField
          control={control}
          jobId={job._id}
          initialOption={initialVariation}
          error={errors.variationId?.message}
        />
      )}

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
