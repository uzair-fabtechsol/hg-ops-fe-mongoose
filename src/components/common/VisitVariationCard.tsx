// IMPORTS
import { Ban, CircleCheck, FilePlus2, Send, Trash2 } from "lucide-react";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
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

// One variation submitted on a visit: its title, status, description, images and date
// CMP
const VisitVariationCard = ({
  variation,
  onEdit,
  onDelete,
  onReject,
  onSubmitInConnect,
  onApprove,
  notice,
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
  } = variation;

  // FUNCTIONS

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
          onSubmitInConnect ||
          onApprove ||
          onReject) && (
          <div className="flex flex-wrap gap-2">
            {actions}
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
            {onReject && (
              <AppButton
                variant="outline"
                leftIcon={<AppIcon icon={Ban} inheritColor />}
                onClick={() => onReject(variation)}
              >
                Reject
              </AppButton>
            )}
          </div>
        )
      }
    >
      <div className="flex flex-col gap-5">
        {notice}
        {status === "approved" && (
          <div className="flex flex-col gap-3">
            <AppAlert
              variant="success"
              title="Approved by the client"
              // NOTE: the price is sent to a planner only
              description={
                typeof totalPriceInPence === "number"
                  ? `Total price: ${formatExactMoney(penceToPounds(totalPriceInPence))}`
                  : undefined
              }
            />
            {approvedProofs.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-muted-foreground">
                  Approval proof ({approvedProofs.length})
                </p>
                <VisitPhotoGrid
                  photos={approvedProofs}
                  title="Approval proof"
                  emptyText=""
                />
              </div>
            )}
          </div>
        )}
        {status === "rejected" && (
          <div className="flex flex-col gap-3">
            <AppAlert
              variant="danger"
              title="Rejected by the client"
              description={rejectionReason}
            />
            {rejectionProofs.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-muted-foreground">
                  Rejection proof ({rejectionProofs.length})
                </p>
                <VisitPhotoGrid
                  photos={rejectionProofs}
                  title="Rejection proof"
                  emptyText=""
                />
              </div>
            )}
          </div>
        )}
        <div className="flex flex-col gap-1">
          <p className="text-muted-foreground">Description</p>
          {/* Keeps the line breaks the user typed, and wraps a very long word */}
          <p className="wrap-anywhere whitespace-pre-line">{description}</p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground">Images ({images.length})</p>
          <VisitPhotoGrid
            photos={images}
            title="Variation image"
            emptyText="No images were added."
          />
        </div>
        <p className="text-muted-foreground">
          Submitted {formatDateTime(createdAt)}
        </p>
      </div>
    </SectionCard>
  );
};

export default VisitVariationCard;
