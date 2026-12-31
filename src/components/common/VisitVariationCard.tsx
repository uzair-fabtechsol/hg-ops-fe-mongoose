// IMPORTS
import { Ban, FilePlus2, Trash2 } from "lucide-react";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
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
  // NOTE: the images are presigned URLs that expire after 5 minutes, so they are only shown, never stored
  const renderThumbnails = (urls: string[], label: string) => (
    <div className="flex flex-wrap gap-2">
      {urls.map((url, index) => (
        <a key={url} href={url} target="_blank" rel="noopener noreferrer">
          <img
            src={url}
            alt={`${title} ${label} ${index + 1}`}
            loading="lazy"
            className="size-20 rounded-md object-cover"
          />
        </a>
      ))}
    </div>
  );

  // JSX
  return (
    <SectionCard
      title={title}
      icon={FilePlus2}
      action={<StatusBadge {...VARIATION_STATUS_BADGES[status]} />}
      footer={
        (onEdit || onDelete || onReject) && (
          <div className="flex flex-wrap gap-2">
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
      <div className="flex flex-col gap-3">
        {status === "rejected" && (
          <AppAlert
            variant="danger"
            title="Rejected by the client"
            description={rejectionReason}
          />
        )}
        {rejectionProofs.length > 0 && (
          <div className="flex flex-col gap-1">
            <p className="text-muted-foreground">Rejection proof</p>
            {renderThumbnails(rejectionProofs, "rejection proof")}
          </div>
        )}
        {/* Keeps the line breaks the user typed, and wraps a very long word */}
        <p className="wrap-anywhere whitespace-pre-line">{description}</p>
        {images.length > 0 && renderThumbnails(images, "image")}
        <p className="text-muted-foreground">
          Submitted {formatDateTime(createdAt)}
        </p>
      </div>
    </SectionCard>
  );
};

export default VisitVariationCard;
