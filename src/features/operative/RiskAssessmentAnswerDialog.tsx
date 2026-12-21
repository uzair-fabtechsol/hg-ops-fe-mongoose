// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormPhotoNamesField from "@/components/common/FormPhotoNamesField";
import FormSelectField from "@/components/common/FormSelectField";
import {
  getRiskAssessmentAnswerSchema,
  RISK_ASSESSMENT_ANSWER_OPTIONS,
} from "@/constants/operativeJob";
import type {
  RiskAssessmentAnswerDialogProps,
  RiskAssessmentAnswerValues,
} from "@/types/operative";

// Answers one risk assessment question with yes or no, and photos when the question asks for them
// CMP
const RiskAssessmentAnswerDialog = ({
  riskAssessment,
  onClose,
  onSubmit,
  isPending,
}: RiskAssessmentAnswerDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RiskAssessmentAnswerValues>({
    resolver: zodResolver(
      getRiskAssessmentAnswerSchema(riskAssessment?.isPhotoRequired ?? false),
    ),
    values: {
      answer: riskAssessment?.answer ?? "",
      photos: riskAssessment?.photos ?? [],
    },
  });

  // FUNCTIONS
  const handleClose = () => {
    reset();
    onClose();
  };

  if (!riskAssessment) return null;

  // JSX
  return (
    <AppDialog
      open
      onClose={handleClose}
      icon={ShieldCheck}
      title={riskAssessment.hazardTitle}
      description="Answer the question for this visit."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <AppButton type="submit" disabled={isPending}>
          Save answer
        </AppButton>
      }
    >
      <p className="font-medium wrap-anywhere whitespace-pre-line">
        {riskAssessment.questionText}
      </p>
      {riskAssessment.helpText && (
        <p className="text-muted-foreground wrap-anywhere whitespace-pre-line">
          {riskAssessment.helpText}
        </p>
      )}

      <FormSelectField
        control={control}
        name="answer"
        label="Answer"
        options={RISK_ASSESSMENT_ANSWER_OPTIONS}
        placeholder="Choose yes or no"
        error={errors.answer?.message}
      />

      <FormPhotoNamesField
        control={control}
        name="photos"
        label={
          riskAssessment.isPhotoRequired ? "Photos *" : "Photos (optional)"
        }
        emptyText={
          riskAssessment.isPhotoRequired
            ? "At least one photo is needed for this question."
            : "No photo added."
        }
        buttonLabel="Take or upload"
        sampleLabel="Sample photo (demo)"
        isMultiple
        usesCamera
        error={errors.photos?.message}
      />
    </AppDialog>
  );
};

export default RiskAssessmentAnswerDialog;
