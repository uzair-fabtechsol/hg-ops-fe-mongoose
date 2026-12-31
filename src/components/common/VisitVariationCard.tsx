// IMPORTS
import { FilePlus2, Trash2 } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import type { VisitVariationCardProps } from "@/types/shared";
import { camelToTitleCase, formatDateTime } from "@/utils/format";

// One variation submitted on a visit: its title, status, description, images and date
// CMP
const VisitVariationCard = ({
  variation,
  onEdit,
  onDelete,
}: VisitVariationCardProps) => {
  // VARS
  const { status, title, description, images, createdAt } = variation;

  // FUNCTIONS

  // JSX
  return (
    <SectionCard
      title={title}
      icon={FilePlus2}
      action={<StatusBadge label={camelToTitleCase(status)} tone="warning" />}
      footer={
        (onEdit || onDelete) && (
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
          </div>
        )
      }
    >
      <div className="flex flex-col gap-3">
        {/* Keeps the line breaks the user typed, and wraps a very long word */}
        <p className="wrap-anywhere whitespace-pre-line">{description}</p>
        {/* NOTE: the images are presigned URLs that expire after 5 minutes, so they are only shown, never stored */}
        {images.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {images.map((image, index) => (
              <a
                key={image}
                href={image}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={image}
                  alt={`${title} image ${index + 1}`}
                  loading="lazy"
                  className="size-20 rounded-md object-cover"
                />
              </a>
            ))}
          </div>
        )}
        <p className="text-muted-foreground">
          Submitted {formatDateTime(createdAt)}
        </p>
      </div>
    </SectionCard>
  );
};

export default VisitVariationCard;
