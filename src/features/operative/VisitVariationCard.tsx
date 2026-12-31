// IMPORTS
import { FilePlus2 } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { EMPTY_VALUE } from "@/constants/ui";
import type { VisitVariationCardProps } from "@/types/operative";
import { camelToTitleCase } from "@/utils/format";

// The variation submitted on this visit: its status, title, description and images
// CMP
const VisitVariationCard = ({ variation }: VisitVariationCardProps) => {
  // VARS
  const { status, title, description, images } = variation;

  // FUNCTIONS

  // JSX
  return (
    <SectionCard
      title="Variation"
      icon={FilePlus2}
      action={
        status && (
          <StatusBadge label={camelToTitleCase(status)} tone="warning" />
        )
      }
    >
      <div className="flex flex-col gap-3">
        <p className="font-medium wrap-anywhere">{title ?? EMPTY_VALUE}</p>
        {/* Keeps the line breaks the user typed, and wraps a very long word */}
        <p className="wrap-anywhere whitespace-pre-line">
          {description ?? EMPTY_VALUE}
        </p>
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
                  alt={`Variation image ${index + 1}`}
                  loading="lazy"
                  className="size-20 rounded-md object-cover"
                />
              </a>
            ))}
          </div>
        )}
      </div>
    </SectionCard>
  );
};

export default VisitVariationCard;
