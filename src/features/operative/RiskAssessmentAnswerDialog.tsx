// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import FormPhotoUploadField from "@/components/common/FormPhotoUploadField";
import FormSavedPhotosField from "@/components/common/FormSavedPhotosField";
import FormSelectField from "@/components/common/FormSelectField";
import {
  getRiskAssessmentAnswerSchema,
  RISK_ASSESSMENT_ANSWER_OPTIONS,
  RISK_ASSESSMENT_MAX_PHOTOS,
  RISK_ASSESSMENT_PHOTO_TYPES,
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
  // A "No" answer waiting for the leader to confirm it
  const [noAnswer, setNoAnswer] = useState<RiskAssessmentAnswerValues | null>(
    null,
  );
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
      // NOTE: the saved photos are temporary URLs. They are sent back as received to keep them, and new files are added beside them.
      keptPhotos: riskAssessment?.isPhotoRequired ? riskAssessment.photos : [],
      photos: [],
    },
  });
  const keptPhotos = useWatch({ control, name: "keptPhotos" });

  // FUNCTIONS
  const handleClose = () => {
    reset();
    onClose();
  };

  const handleValidSubmit = (values: RiskAssessmentAnswerValues) => {
    // NOTE: saving an answer that is already "no" pauses nothing, so it needs no confirmation
    if (values.answer === "no" && riskAssessment?.answer !== "no")
      setNoAnswer(values);
    else onSubmit(values);
  };

  const handleConfirmNo = () => {
    if (noAnswer) onSubmit(noAnswer);
  };

  if (!riskAssessment) return null;

  // JSX
  // NOTE: the confirmation sits beside the dialog, so its submit does not reach the answer form
  return (
    <>
      <AppDialog
        open
        onClose={handleClose}
        icon={ShieldCheck}
        title={riskAssessment.hazardTitle}
        description="Answer the question for this visit."
        onSubmit={handleSubmit(handleValidSubmit)}
        footer={
          <AppButton type="submit" loading={isPending}>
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

        <AppAlert
          variant="info"
          title="How to answer"
          description={
            <>
              Answer <strong>Yes</strong> if there is no problem. Answer{" "}
              <strong>No</strong> if there is a problem on site, and explain it
              in the question text. Any <strong>No</strong> counts as a problem.
            </>
          }
        />

        <FormSelectField
          control={control}
          name="answer"
          label="Answer"
          options={RISK_ASSESSMENT_ANSWER_OPTIONS}
          placeholder="Choose yes or no"
          error={errors.answer?.message}
        />

        {riskAssessment.isPhotoRequired && (
          <>
            <FormSavedPhotosField
              control={control}
              name="keptPhotos"
              label="Saved photos"
              hint="Remove a photo to delete it from the answer"
            />
            <FormPhotoUploadField
              control={control}
              name="photos"
              label="Add photos *"
              hint={`JPEG or PNG, up to ${RISK_ASSESSMENT_MAX_PHOTOS} photos in total`}
              emptyText="At least one photo is needed for this question."
              buttonLabel="Upload from device"
              accept={RISK_ASSESSMENT_PHOTO_TYPES.join(",")}
              maxPhotos={RISK_ASSESSMENT_MAX_PHOTOS - keptPhotos.length}
              error={errors.photos?.message}
            />
          </>
        )}
      </AppDialog>

      <ConfirmDialog
        open={noAnswer !== null}
        onClose={() => setNoAnswer(null)}
        variant="warning"
        title="Submit a No answer?"
        description="This reports a problem on site."
        message={
          riskAssessment.isCritical
            ? "Every running timer will be paused, and the visit is blocked until the planner removes the block."
            : "Every running timer will be paused."
        }
        confirmLabel="Submit No"
        onConfirm={handleConfirmNo}
      />
    </>
  );
};

export default RiskAssessmentAnswerDialog;
