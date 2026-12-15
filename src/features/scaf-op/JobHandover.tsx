// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Check, File, Users } from "lucide-react";

import FormCheckboxGroupField from "@/components/common/FormCheckboxGroupField";
import FormInputField from "@/components/common/FormInputField";
import FormPhotoNamesField from "@/components/common/FormPhotoNamesField";
import FormSignatureField from "@/components/common/FormSignatureField";
import FormTextareaField from "@/components/common/FormTextareaField";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getSignOffSchema, SIGN_OFF_CHECKS } from "@/constants/scafOpJob";
import type {
  JobHandoverValues,
  ScafOpJob,
  ScafOpSignOff,
} from "@/types/scafOp";
import { getCurrentTime } from "@/utils/date";

// TYPES
type JobHandoverProps = {
  job: ScafOpJob;
  // Labour recorded on the job, for example "01:05:09" and "2.17"
  onSite: string;
  personHours: string;
  onSign: (signOff: ScafOpSignOff) => void;
};

// CONSTANTS
const GANG_LEAD = "A. Walker";

// Checks, the client's name and signature that close a job
// CMP CMP CMP
const JobHandover = ({
  job,
  onSite,
  personHours,
  onSign,
}: JobHandoverProps) => {
  // VARS
  const isErect = job.kind === "erect";
  const checks = SIGN_OFF_CHECKS[job.kind];
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<JobHandoverValues>({
    resolver: zodResolver(getSignOffSchema(job.kind, checks.length)),
    defaultValues: {
      ticked: [],
      note: "",
      by: GANG_LEAD,
      client: "",
      isSigned: false,
      tagPhoto: [],
    },
  });

  // FUNCTIONS
  // TODO: save the sign-off through the API and unlock the next job
  const handleSign = ({ by, client, note, tagPhoto }: JobHandoverValues) => {
    onSign({
      by: by || GANG_LEAD,
      client,
      time: getCurrentTime(),
      note,
      checks,
      hasTagPhoto: tagPhoto.length > 0,
    });
  };

  // JSX JSX JSX
  return (
    <>
      <PageHeader
        pageHeading="Handover and sign-off"
        pageDescription={`${job.id} · ${job.address}`}
      />

      <Alert variant="info">
        <File />
        <AlertDescription>
          <b>{isErect ? "Hand the scaffold over" : "Sign off the strike"}.</b>{" "}
          Labour recorded: {onSite}, {personHours} person-hours. Signing closes
          the job and unlocks the next one.
        </AlertDescription>
      </Alert>

      <form
        onSubmit={handleSubmit(handleSign)}
        noValidate
        className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]"
      >
        {/* DIVIDER Checks ------------------------- */}
        <SectionCard
          title={isErect ? "Handover checks" : "Strike checks"}
          icon={Check}
        >
          <div className="flex flex-col gap-4">
            <FormCheckboxGroupField
              control={control}
              name="ticked"
              label="Checks"
              isLabelHidden
              options={checks.map((check) => ({ value: check, label: check }))}
              error={errors.ticked?.message}
            />

            <FormTextareaField
              control={control}
              name="note"
              label="Notes (optional)"
              placeholder="Anything the Controller or client should know"
            />
          </div>
        </SectionCard>

        {/* DIVIDER Sign-off ------------------------- */}
        <SectionCard title="Sign-off" icon={Users}>
          <div className="flex flex-col gap-4">
            <FormInputField
              control={control}
              name="by"
              label="Signed by (gang lead)"
            />

            <FormInputField
              control={control}
              name="client"
              label={
                isErect
                  ? "Accepted by (client or site representative) *"
                  : "Site cleared, accepted by (client or site representative) *"
              }
              placeholder="Name"
              error={errors.client?.message}
            />

            <FormSignatureField
              control={control}
              name="isSigned"
              label="Signature *"
              error={errors.isSigned?.message}
            />

            {isErect && (
              <FormPhotoNamesField
                control={control}
                name="tagPhoto"
                label="Photo of the dated inspection tag *"
                emptyText="Required for a handover. The date on the tag must be readable."
                buttonLabel="Take or upload"
                sampleLabel="Sample photo (demo)"
                getSampleName={() => "sample-tag-photo.jpg"}
                usesCamera
                error={errors.tagPhoto?.message}
              />
            )}

            <Button type="submit" leftIcon={<Check />}>
              Sign and close job
            </Button>
          </div>
        </SectionCard>
      </form>
    </>
  );
};

export default JobHandover;
