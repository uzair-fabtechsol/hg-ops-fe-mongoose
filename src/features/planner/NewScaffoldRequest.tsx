// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Camera } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import BackButton from "@/components/common/BackButton";
import FormCheckboxGroupField from "@/components/common/FormCheckboxGroupField";
import FormInputField from "@/components/common/FormInputField";
import FormPhotoNamesField from "@/components/common/FormPhotoNamesField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import ReadOnlyField from "@/components/common/ReadOnlyField";
import SectionCard from "@/components/common/SectionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  SCAFFOLD_JOBS,
  SCAFFOLD_REQUEST_SCHEMA,
  SCAFFOLD_REQUIREMENTS,
} from "@/constants/scaffoldRequest";
import type { ScaffoldRequestValues } from "@/types/planner";
import { getSuggestedDate } from "@/utils/date";

// TYPES
type NewScaffoldRequestProps = {
  // Job that is chosen when the form opens, for example when it is opened from a job
  initialJob?: string;
  onBack: () => void;
  onCreate: (values: ScaffoldRequestValues) => void;
};

// CONSTANTS
const FLOW = [
  "1 Describe it",
  "2 Planner review",
  "3 Client approval",
  "4 Unallocated Scaffolding",
];

const JOB_OPTIONS = SCAFFOLD_JOBS.map(({ value, address }) => ({
  value,
  label: `${value} · ${address}`,
}));

// CMP CMP CMP
const NewScaffoldRequest = ({
  initialJob = "",
  onBack,
  onCreate,
}: NewScaffoldRequestProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ScaffoldRequestValues>({
    resolver: zodResolver(SCAFFOLD_REQUEST_SCHEMA),
    defaultValues: {
      job: SCAFFOLD_JOBS.some(({ value }) => value === initialJob)
        ? initialJob
        : "",
      location: "",
      height: "",
      width: "",
      depth: "",
      neededBy: getSuggestedDate(7),
      requirements: [],
      notes: "",
      photos: [],
    },
  });

  const job = useWatch({ control, name: "job" });

  const site = SCAFFOLD_JOBS.find(({ value }) => value === job)?.address ?? "";

  // FUNCTIONS
  // JSX JSX JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} label="Back to scaffold requests" />

      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="New scaffold request"
        pageDescription="Scaffold is treated as a variation. The client approves it first, then it moves into Unallocated Scaffolding for the Controller."
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {FLOW.map((step, index) => (
            <Badge key={step} variant={index === 0 ? "default" : "outline"}>
              {step}
            </Badge>
          ))}
        </div>

        <form
          onSubmit={handleSubmit(onCreate)}
          noValidate
          className="flex flex-col gap-4"
        >
          {/* DIVIDER Details ------------------------- */}
          <SectionCard title="Request details" icon={Camera}>
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormSelectField
                  control={control}
                  name="job"
                  label="Roofing job *"
                  options={JOB_OPTIONS}
                  placeholder="Choose the job"
                  error={errors.job?.message}
                />

                <ReadOnlyField
                  label="Site"
                  placeholder="Filled from the job"
                  value={site}
                />

                <FormInputField
                  control={control}
                  name="location"
                  label="Where on the building? *"
                  placeholder="e.g. Rear elevation, above the extension"
                  error={errors.location?.message}
                  fieldClassName="sm:col-span-2"
                />

                <FormInputField
                  control={control}
                  name="height"
                  label="Rough height (m) *"
                  inputMode="decimal"
                  placeholder="e.g. 6.5"
                  error={errors.height?.message}
                />

                <FormInputField
                  control={control}
                  name="width"
                  label="Rough width / length (m) *"
                  inputMode="decimal"
                  placeholder="e.g. 8"
                  error={errors.width?.message}
                />

                <FormInputField
                  control={control}
                  name="depth"
                  label="Rough depth or projection (m)"
                  inputMode="decimal"
                  placeholder="optional"
                  error={errors.depth?.message}
                />

                <FormInputField
                  control={control}
                  name="neededBy"
                  label="Needed by"
                  type="date"
                />
              </div>

              {/* DIVIDER Requirements ------------------------- */}
              <FormCheckboxGroupField
                control={control}
                name="requirements"
                label="Requirements"
                options={SCAFFOLD_REQUIREMENTS.map((requirement) => ({
                  value: requirement,
                  label: requirement,
                }))}
                isBoxed
                optionsClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
              />

              <FormTextareaField
                control={control}
                name="notes"
                label="Notes for the client and the Controller"
                placeholder="Ground conditions, access, obstructions..."
              />

              {/* DIVIDER Photos ------------------------- */}
              <FormPhotoNamesField
                control={control}
                name="photos"
                label="Photos showing where scaffold is needed *"
                emptyText="No photos yet."
                buttonLabel="Upload or take photo"
                sampleLabel="Add sample photo (demo)"
                isMultiple
                error={errors.photos?.message}
              />
            </div>
          </SectionCard>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" rightIcon={<ArrowRight />}>
              Create request
            </Button>
            <Button type="button" variant="outline" onClick={onBack}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </PageFlexCol>
  );
};

export default NewScaffoldRequest;
