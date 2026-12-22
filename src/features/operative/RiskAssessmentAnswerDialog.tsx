// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormPhotoUploadField from "@/components/common/FormPhotoUploadField";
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
      // NOTE: the saved photos are temporary URLs, not files, so a new answer always starts without photos
      photos: [],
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

      {riskAssessment.isPhotoRequired && riskAssessment.photos.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground">
            Current photos. The photos you add replace them.
          </p>
          <div className="flex flex-wrap gap-2">
            {riskAssessment.photos.map((photo, index) => (
              <a
                key={photo}
                href={photo}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={photo}
                  alt={`Current photo ${index + 1}`}
                  className="size-20 rounded-md object-cover"
                />
              </a>
            ))}
          </div>
        </div>
      )}

      {riskAssessment.isPhotoRequired && (
        <FormPhotoUploadField
          control={control}
          name="photos"
          label="Photos *"
          hint={`JPEG or PNG, up to ${RISK_ASSESSMENT_MAX_PHOTOS} photos`}
          emptyText="At least one photo is needed for this question."
          buttonLabel="Upload from device"
          accept={RISK_ASSESSMENT_PHOTO_TYPES.join(",")}
          maxPhotos={RISK_ASSESSMENT_MAX_PHOTOS}
          error={errors.photos?.message}
        />
      )}
    </AppDialog>
  );
};

export default RiskAssessmentAnswerDialog;
