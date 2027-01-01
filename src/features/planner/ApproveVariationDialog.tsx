// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormPhotoUploadField from "@/components/common/FormPhotoUploadField";
import { VARIATION_APPROVE_SCHEMA } from "@/constants/jobVisit";
import {
  VARIATION_IMAGE_TYPES,
  VARIATION_MAX_IMAGES,
} from "@/constants/operativeJob";
import {
  useApproveJobVisitVariation,
  useUploadJobVisitVariationApprovalProofs,
} from "@/hooks/useJobVisitHook";
import type {
  ApproveVariationDialogProps,
  VariationApprovalValues,
} from "@/types/planner";

// Records that the client approved a variation, with the agreed price and proof images
// NOTE: mount it only while it is open, so it always starts empty
// CMP
const ApproveVariationDialog = ({
  visitId,
  variation,
  onClose,
}: ApproveVariationDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VariationApprovalValues>({
    resolver: zodResolver(VARIATION_APPROVE_SCHEMA),
    defaultValues: { price: "", proofs: [] },
  });
  const { mutate: uploadProofs, isPending: isUploading } =
    useUploadJobVisitVariationApprovalProofs();
  const { mutate: approveVariation, isPending: isApproving } =
    useApproveJobVisitVariation();
  const isPending = isUploading || isApproving;

  // FUNCTIONS
  // After a failure the dialog stays open, with the reason shown in a toast
  const handleValidSubmit = ({ price, proofs }: VariationApprovalValues) => {
    const ids = { jobVisitId: visitId, variationId: variation._id };

    // The approval takes the keys of the uploaded images, never the files
    uploadProofs(
      { ...ids, images: proofs },
      {
        onSuccess: (keys) =>
          approveVariation(
            {
              ...ids,
              totalPriceInPence: Math.round(Number(price) * 100),
              approvedProofs: keys,
            },
            { onSuccess: onClose },
          ),
      },
    );
  };

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      variant="warning"
      icon={CircleCheck}
      title="Approve variation"
      description="An approval is final."
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isPending}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isPending}>
          Approve variation
        </AppButton>
      }
    >
      <p className="text-muted-foreground wrap-anywhere">
        Record that the client approved “{variation.title}”.
      </p>
      <FormInputField
        control={control}
        name="price"
        label="Total price in £ *"
        inputMode="decimal"
        placeholder="e.g. 1240.00"
        error={errors.price?.message}
      />
      <FormPhotoUploadField
        control={control}
        name="proofs"
        label="Proof images *"
        hint={`A Connect screenshot, email or purchase order. JPEG or PNG, up to ${VARIATION_MAX_IMAGES} images`}
        emptyText="No images added."
        buttonLabel="Upload from device"
        accept={VARIATION_IMAGE_TYPES.join(",")}
        maxPhotos={VARIATION_MAX_IMAGES}
        error={errors.proofs?.message}
      />
    </AppDialog>
  );
};

export default ApproveVariationDialog;
