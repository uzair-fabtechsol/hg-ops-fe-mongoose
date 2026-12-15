// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { PencilLine } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormLocationField from "@/components/common/FormLocationField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import { getJobSchema, JOB_TYPE_OPTIONS } from "@/constants/job";
import { useUpdateJob } from "@/hooks/useJobHook";
import type { CreateJobRequestBody } from "@/response-types/jobResponseType";
import type { JobEditDialogProps, JobValues } from "@/types/planner";
import { getJobUpdateBody, getJobValues } from "@/utils/jobUpdate";
import { RecordViewContext } from "@/utils/recordViewContext";

import JobPartyFields from "./JobPartyFields";
import JobPriorityRuleField from "./JobPriorityRuleField";

// Form to edit a job. Its source cannot be changed here.
// NOTE: mount it only while it is open, so it always starts from the job's current details
// CMP
const JobEditDialog = ({ job, onClose }: JobEditDialogProps) => {
  // VARS
  const isConnect = job.source === "connect";
  const {
    control,
    handleSubmit,
    setValue,
    setError,
    getValues,
    formState: { errors },
  } = useForm<JobValues, unknown, CreateJobRequestBody>({
    resolver: zodResolver(getJobSchema(job.source)),
    defaultValues: getJobValues(job),
  });
  const { mutate: updateJob, isPending } = useUpdateJob();
  // The details shown in place of the form
  const [recordView, setRecordView] = useState<() => ReactNode>();

  // FUNCTIONS
  // NOTE: wrapped, or React would call the view as a state updater
  const showRecordView = (view?: () => ReactNode) => setRecordView(() => view);

  const handleValidSubmit = (body: CreateJobRequestBody) => {
    const update = getJobUpdateBody(body, job);
    // The API rejects an update with nothing in it
    if (Object.keys(update).length === 0) {
      onClose();
      return;
    }

    const reason = getValues("reason").trim();
    const needsReason = [
      "priorityRuleId",
      "clientDueDate",
      "plannedDueDate",
    ].some((key) => key in update);

    if (needsReason && !reason) {
      setError("reason", {
        message: "Give a reason for changing the priority or a due date",
      });
      return;
    }

    updateJob(
      { jobId: job._id, body: { ...update, reason: reason || undefined } },
      { onSuccess: onClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={PencilLine}
      size="lg"
      title="Edit job"
      description="Update this job."
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isPending}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        !recordView && (
          <AppButton type="submit" loading={isPending}>
            Save changes
          </AppButton>
        )
      }
    >
      <RecordViewContext value={showRecordView}>
        {recordView?.()}

        {/* NOTE: hidden, not removed, so the fields keep their state */}
        <div className={recordView ? "hidden" : "contents"}>
          <JobPartyFields
            control={control}
            setValue={setValue}
            errors={errors}
            isConnect={isConnect}
            job={job}
          />

          <FormSelectField
            control={control}
            name="jobType"
            label="Job type"
            options={JOB_TYPE_OPTIONS}
            error={errors.jobType?.message}
          />

          {isConnect && (
            <FormInputField
              control={control}
              name="connectReference"
              label="Connect reference"
              error={errors.connectReference?.message}
            />
          )}

          <FormInputField
            control={control}
            name="address"
            label="Address"
            error={errors.address?.message}
          />

          <FormLocationField
            control={control}
            label="Job location"
            error={errors.location?.message}
            mapHeightClassName="h-80"
          />

          <JobPriorityRuleField control={control} errors={errors} job={job} />

          {!isConnect && (
            <FormInputField
              control={control}
              name="fixedPrice"
              label="Fixed price in £"
              inputMode="decimal"
              error={errors.fixedPrice?.message}
            />
          )}

          <FormInputField
            control={control}
            name="clientDueDate"
            label={isConnect ? "Client due date" : "Client due date (optional)"}
            type="date"
            error={errors.clientDueDate?.message}
          />

          <FormInputField
            control={control}
            name="plannedDueDate"
            label="Planned due date (optional)"
            type="date"
            error={errors.plannedDueDate?.message}
          />

          <FormTextareaField
            control={control}
            name="reason"
            label="Reason for the change"
            hint="Required when the priority or a due date changes."
            error={errors.reason?.message}
          />
        </div>
      </RecordViewContext>
    </AppDialog>
  );
};

export default JobEditDialog;
