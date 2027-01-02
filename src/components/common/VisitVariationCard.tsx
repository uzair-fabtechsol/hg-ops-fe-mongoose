// IMPORTS
import {
  Ban,
  CalendarCheck,
  CalendarPlus,
  CircleCheck,
  FilePlus2,
  PoundSterling,
  Send,
  Trash2,
} from "lucide-react";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import KeyValueBoxes from "@/components/common/KeyValueBoxes";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import VisitPhotoGrid from "@/components/common/VisitPhotoGrid";
import { VARIATION_STATUS_BADGES } from "@/constants/jobVisit";
import type { VisitVariationCardProps } from "@/types/shared";
import {
  formatDateTime,
  formatExactMoney,
  penceToPounds,
} from "@/utils/format";

// One variation submitted on a visit: its title, status, dates, description and images
// CMP
const VisitVariationCard = ({
  variation,
  onEdit,
  onDelete,
  onReject,
  onSetPrice,
  onSubmitInConnect,
  onApprove,
  onNeedsNewVisit,
  onDoneInVisit,
  progress,
  actions,
}: VisitVariationCardProps) => {
  // VARS
  const {
    status,
    title,
    description,
    images,
    rejectionReason,
    rejectionProofs,
    approvedProofs,
    totalPriceInPence,
    createdAt,
    updatedAt,
    pdf,
    requiresNewVisit,
  } = variation;
  // NOTE: the price is sent to a planner only, once it is set
  const hasPrice = typeof totalPriceInPence === "number";
  const facts = [
    { label: "Raised", value: formatDateTime(createdAt) },
    { label: "Last updated", value: formatDateTime(updatedAt) },
    hasPrice
      ? {
          label: "Total price",
          value: formatExactMoney(penceToPounds(totalPriceInPence)),
        }
      : { label: "PDF", value: pdf ? "Saved" : "Not generated" },
  ];
  const proof =
    status === "approved"
      ? { title: "Approval proof", photos: approvedProofs }
      : { title: "Rejection proof", photos: rejectionProofs };

  // FUNCTIONS
  const getDecisionText = () => {
    if (status === "rejected") return rejectionReason;
    // NOTE: null or absent until the planner chooses
    if (typeof requiresNewVisit !== "boolean") return undefined;

    return requiresNewVisit
      ? "The extra work needs a new visit."
      : "The extra work is done in this visit.";
  };

  // JSX
  return (
    <SectionCard
      title={title}
      icon={FilePlus2}
      action={<StatusBadge {...VARIATION_STATUS_BADGES[status]} />}
      footer={
        (actions ||
          onEdit ||
          onDelete ||
          onSetPrice ||
          onSubmitInConnect ||
          onApprove ||
          onNeedsNewVisit ||
          onDoneInVisit ||
          onReject) && (
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            {onReject && (
              <AppButton
                variant="destructive"
                leftIcon={<AppIcon icon={Ban} inheritColor />}
                onClick={() => onReject(variation)}
              >
                Reject
              </AppButton>
            )}
            {/* The way forward is on the right, with the main step last */}
            <div className="ml-auto flex flex-wrap justify-end gap-2">
              {onEdit && (
                <AppButton variant="outline" onClick={() => onEdit(variation)}>
                  Edit
                </AppButton>
              )}
              {onDelete && (
                <AppButton
                  variant="outline"
                  leftIcon={<AppIcon icon={Trash2} inheritColor />}
                  onClick={() => onDelete(variation)}
                >
                  Delete
                </AppButton>
              )}
              {onSetPrice && (
                <AppButton
                  variant={hasPrice ? "outline" : "default"}
                  leftIcon={<AppIcon icon={PoundSterling} inheritColor />}
                  onClick={() => onSetPrice(variation)}
                >
                  {hasPrice ? "Change price" : "Add price"}
                </AppButton>
              )}
              {actions}
              {onSubmitInConnect && (
                <AppButton
                  leftIcon={<AppIcon icon={Send} inheritColor />}
                  onClick={() => onSubmitInConnect(variation)}
                >
                  Submit in Connect
                </AppButton>
              )}
              {onApprove && (
                <AppButton
                  leftIcon={<AppIcon icon={CircleCheck} inheritColor />}
                  onClick={() => onApprove(variation)}
                >
                  Approve
                </AppButton>
              )}
              {onNeedsNewVisit && (
                <AppButton
                  variant="outline"
                  leftIcon={<AppIcon icon={CalendarPlus} inheritColor />}
                  onClick={() => onNeedsNewVisit(variation)}
                >
                  Needs a new visit
                </AppButton>
              )}
              {onDoneInVisit && (
                <AppButton
                  leftIcon={<AppIcon icon={CalendarCheck} inheritColor />}
                  onClick={() => onDoneInVisit(variation)}
                >
                  Done in this visit
                </AppButton>
              )}
            </div>
          </div>
        )
      }
    >
      <div className="flex flex-col gap-5">
        {progress}

        {(status === "approved" || status === "rejected") && (
          <div className="flex flex-col gap-3">
            <AppAlert
              variant={status === "approved" ? "success" : "danger"}
              title={
                status === "approved"
                  ? "Approved by the client"
                  : "Rejected by the client"
              }
              description={getDecisionText()}
            />
            {proof.photos.length > 0 && (
              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold">
                  {proof.title} ({proof.photos.length})
                </h3>
                <VisitPhotoGrid
                  photos={proof.photos}
                  title={proof.title}
                  emptyText=""
                />
              </div>
            )}
          </div>
        )}

        <KeyValueBoxes items={facts} />

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">Description</h3>
          {/* Keeps the line breaks the user typed, and wraps a very long word */}
          <p className="rounded-sm border bg-muted/40 p-4 wrap-anywhere whitespace-pre-line">
            {description}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">Images ({images.length})</h3>
          <VisitPhotoGrid
            photos={images}
            title="Variation image"
            emptyText="No images were added."
          />
        </div>
      </div>
    </SectionCard>
  );
};

export default VisitVariationCard;
