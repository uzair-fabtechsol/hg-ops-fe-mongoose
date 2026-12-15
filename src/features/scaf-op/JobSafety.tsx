// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Check, ShieldAlert } from "lucide-react";

import FormChipsField from "@/components/common/FormChipsField";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { JOB_SAFETY_SCHEMA } from "@/constants/scafOpJob";
import { RAMS_QUESTIONS } from "@/dummy-data/admin/ramsTemplates";
import type { JobSafetyAnswer, JobSafetyValues } from "@/types/scafOp";

// TYPES
type JobSafetyProps = {
  jobId: string;
  onPass: () => void;
  // Called with the question that failed when a critical question is answered No
  onFail: (question: string) => void;
};

// CONSTANTS
const QUESTIONS = RAMS_QUESTIONS.scaffolding;

const ANSWER_OPTIONS: { value: JobSafetyAnswer; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

// The scaffolding site check that has to be answered before any work starts
// CMP CMP CMP
const JobSafety = ({ jobId, onPass, onFail }: JobSafetyProps) => {
  // VARS
  const { control, handleSubmit } = useForm<JobSafetyValues>({
    resolver: zodResolver(JOB_SAFETY_SCHEMA),
    defaultValues: { answers: QUESTIONS.map(() => "") },
  });
  const answers = useWatch({ control, name: "answers" });

  const isComplete = answers.every(Boolean);
  const failedQuestion = QUESTIONS.find(
    ({ isCritical }, index) => isCritical && answers[index] === "no",
  );

  // FUNCTIONS
  const handleComplete = () => {
    if (failedQuestion) {
      onFail(failedQuestion.text);
      return;
    }

    onPass();
  };

  // JSX JSX JSX
  return (
    <>
      <PageHeader
        pageHeading="Safety check"
        pageDescription={`${jobId} · before work starts`}
      />

      <Alert variant="warning">
        <ShieldAlert />
        <AlertDescription>
          <b>Answer every question before work.</b> A <b>No</b> on a critical
          question stops the job and tells the Controller straight away.
        </AlertDescription>
      </Alert>

      <form
        onSubmit={handleSubmit(handleComplete)}
        noValidate
        className="flex flex-col gap-8"
      >
        <div className="flex flex-col gap-3">
          {QUESTIONS.map(({ id, text, isCritical }, index) => (
            <SectionCard
              key={id}
              title={`${index + 1}. ${text}`}
              icon={ShieldAlert}
              tone={
                isCritical && answers[index] === "no" ? "danger" : "default"
              }
              action={
                isCritical && <StatusBadge label="Critical" tone="danger" />
              }
            >
              <FormChipsField
                control={control}
                name={`answers.${index}`}
                label={text}
                isLabelHidden
                options={ANSWER_OPTIONS}
              />
            </SectionCard>
          ))}
        </div>

        <Button
          type="submit"
          leftIcon={<Check />}
          className="w-fit"
          disabled={!isComplete}
        >
          Complete safety check
        </Button>
      </form>
    </>
  );
};

export default JobSafety;
