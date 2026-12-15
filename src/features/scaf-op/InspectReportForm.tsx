// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check } from "lucide-react";
import { useForm } from "react-hook-form";

import FormChipsField from "@/components/common/FormChipsField";
import FormPhotoField from "@/components/common/FormPhotoField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import {
  INSPECTION_ANSWER_OPTIONS,
  INSPECTION_CHECKS,
  INSPECTION_SCHEMA,
} from "@/constants/scafOpInspection";
import {
  SCAF_OP_INSPECTOR,
  SCAF_OP_INSPECTORS,
} from "@/dummy-data/scaf-op/inspection";
import type { ScafOpInspectionValues } from "@/types/scafOp";

// TYPES
type InspectReportFormProps = {
  scaffoldId: string;
  // The inspector the Controller allocated, if any
  allocatedTo?: string;
  onSend: (scaffoldId: string) => void;
};

// CONSTANTS
const INSPECTOR_OPTIONS = SCAF_OP_INSPECTORS.map((name) => ({
  value: name,
  label: name,
}));

// The checklist, findings, photos and inspector of one 7-day inspection report
// CMP CMP CMP
const InspectReportForm = ({
  scaffoldId,
  allocatedTo,
  onSend,
}: InspectReportFormProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ScafOpInspectionValues>({
    resolver: zodResolver(INSPECTION_SCHEMA),
    defaultValues: {
      // Every question starts as Yes, the inspector only changes what failed
      answers: INSPECTION_CHECKS.map(() => "yes" as const),
      findings: "",
      inspector: allocatedTo ?? SCAF_OP_INSPECTOR,
      tagPhotos: [],
      otherPhotos: [],
    },
  });

  // FUNCTIONS
  // TODO: send the report to the Controller through the API once the backend is available
  const onSubmit = () => onSend(scaffoldId);

  // JSX JSX JSX
  return (
    <SectionCard title={`Inspection report · ${scaffoldId}`} icon={Check}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5"
      >
        <div className="flex flex-col gap-3">
          {INSPECTION_CHECKS.map((question, index) => (
            <div
              key={question}
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3"
            >
              <p className="font-semibold">
                {index + 1}. {question}
              </p>
              <FormChipsField
                control={control}
                name={`answers.${index}`}
                label={question}
                isLabelHidden
                options={INSPECTION_ANSWER_OPTIONS}
                fieldClassName="w-auto"
              />
            </div>
          ))}
        </div>

        <FormTextareaField
          control={control}
          name="findings"
          label={
            <>
              Findings and remedial actions
              <span className="font-normal text-muted-foreground">
                {" "}
                (required if any answer is No)
              </span>
            </>
          }
          placeholder="e.g. Two boards missing on lift 3, north return"
          error={errors.findings?.message}
        />

        <FormPhotoField
          control={control}
          name="tagPhotos"
          label="Photo of the dated inspection tag *"
          emptyText="Required. The date on the tag must be readable."
          buttonLabel="Photo of the tag"
          error={errors.tagPhotos?.message}
        />

        <FormPhotoField
          control={control}
          name="otherPhotos"
          label="Other photos (optional)"
          emptyText="No other photos."
          buttonLabel="Other photo"
          isMultiple
        />

        <FormSelectField
          control={control}
          name="inspector"
          label="Inspector (competent, in date)"
          options={INSPECTOR_OPTIONS}
          error={errors.inspector?.message}
          hint="Only inspectors on the Administrator list with an in-date qualification can sign."
        />

        <Button type="submit" rightIcon={<ArrowRight />}>
          Send report to the Controller
        </Button>

        <p className="text-muted-foreground">
          A failed inspection sets Do Not Use once the Controller marks it Fail.
        </p>
      </form>
    </SectionCard>
  );
};

export default InspectReportForm;
