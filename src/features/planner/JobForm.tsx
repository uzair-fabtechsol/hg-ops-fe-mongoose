// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import BackButton from "@/components/common/BackButton";
import FormInputField from "@/components/common/FormInputField";
import FormLocationField from "@/components/common/FormLocationField";
import FormSection from "@/components/common/FormSection";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import {
  getJobSchema,
  JOB_FORM_DEFAULT_VALUES,
  JOB_FORM_TEXT,
} from "@/constants/job";
import { useCreateJob } from "@/hooks/useJobHook";
import type { CreateJobRequestBody } from "@/response-types/jobResponseType";
import type { JobFormProps, JobValues } from "@/types/planner";

import JobPartyFields from "./JobPartyFields";
import JobPriorityRuleField from "./JobPriorityRuleField";

// Form to create a Connect job or a private job
// CMP
const JobForm = ({ source, onBack }: JobFormProps) => {
  // VARS
  const isConnect = source === "connect";
  const { heading, description } = JOB_FORM_TEXT[source];
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<JobValues, unknown, CreateJobRequestBody>({
    resolver: zodResolver(getJobSchema(source)),
    defaultValues: JOB_FORM_DEFAULT_VALUES,
  });
  const { mutate: createJob, isPending } = useCreateJob();

  // FUNCTIONS
  const handleValidSubmit = (body: CreateJobRequestBody) =>
    createJob({ ...body, jobType: "roofing" }, { onSuccess: onBack });

  // JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} />

      <PageHeader pageHeading={heading} pageDescription={description} />

      <form
        onSubmit={handleSubmit(handleValidSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        {/* DIVIDER Company and client ------------------------- */}
        <FormSection number={1} title="Company and client">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <JobPartyFields
              control={control}
              setValue={setValue}
              errors={errors}
              isConnect={isConnect}
              companyType="roofing"
            />
          </div>
        </FormSection>

        {/* DIVIDER Job details ------------------------- */}
        <FormSection number={2} title="Job details">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInputField
              control={control}
              name="title"
              label="Title"
              placeholder="e.g. Replace broken roof tiles"
              fieldClassName="sm:col-span-2"
              error={errors.title?.message}
            />

            {isConnect && (
              <FormInputField
                control={control}
                name="connectReference"
                label="Connect reference"
                placeholder="e.g. LBS-48213"
                error={errors.connectReference?.message}
              />
            )}

            <FormInputField
              control={control}
              name="address"
              label="Address"
              fieldClassName="sm:col-span-2"
              error={errors.address?.message}
            />

            <FormLocationField
              control={control}
              label="Job location"
              fieldClassName="sm:col-span-2"
              error={errors.location?.message}
            />

            <JobPriorityRuleField control={control} errors={errors} />

            {!isConnect && (
              <FormInputField
                control={control}
                name="fixedPrice"
                label="Fixed price in £"
                inputMode="decimal"
                placeholder="e.g. 850.00"
                error={errors.fixedPrice?.message}
              />
            )}

            <FormInputField
              control={control}
              name="clientDueDate"
              label={
                isConnect ? "Client due date" : "Client due date (optional)"
              }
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
          </div>
        </FormSection>

        {/* DIVIDER Actions ------------------------- */}
        <div className="flex justify-end">
          <AppButton
            type="submit"
            loading={isPending}
            leftIcon={<AppIcon icon={Check} inheritColor />}
          >
            Create job
          </AppButton>
        </div>
      </form>
    </PageFlexCol>
  );
};

export default JobForm;
