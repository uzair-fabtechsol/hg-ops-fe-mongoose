// IMPORTS
import { Ban, FilePlus2, Trash2 } from "lucide-react";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import VisitPhotoGrid from "@/components/common/VisitPhotoGrid";
import { VARIATION_STATUS_BADGES } from "@/constants/jobVisit";
import type { VisitVariationCardProps } from "@/types/shared";
import { formatDateTime } from "@/utils/format";

// One variation submitted on a visit: its title, status, description, images and date
// CMP
const VisitVariationCard = ({
  variation,
  onEdit,
  onDelete,
  onReject,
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
        (actions || onEdit || onDelete || onReject) && (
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
