// IMPORTS
import { NotebookPen, Trash2 } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import SectionCard from "@/components/common/SectionCard";
import { EMPTY_VALUE } from "@/constants/ui";
import { formatTimeOfDay } from "@/utils/date";
import type { LeaderNoteCardProps } from "@/types/operative";

// HELPER FUNCTIONS
const formatNoteTime = (value: string) => {
  const date = new Date(value);
  const day = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });

  return `${day}, ${formatTimeOfDay(date)}`;
};

// One leader note of the visit: its title, description, images and who wrote it
// CMP
const LeaderNoteCard = ({
  leaderNote,
  onEdit,
  onDelete,
}: LeaderNoteCardProps) => {
  // VARS
  const {
    title,
    description,
    images,
    createdByUserDetails,
    createdAt,
    updatedAt,
  } = leaderNote;
  const isEdited = updatedAt !== createdAt;

  // FUNCTIONS

  // JSX
  return (
    <SectionCard
      title={title}
      icon={NotebookPen}
      footer={
        (onEdit || onDelete) && (
          <div className="flex flex-wrap gap-2">
            {onEdit && (
              <AppButton variant="outline" onClick={() => onEdit(leaderNote)}>
                Edit
              </AppButton>
            )}
            {onDelete && (
              <AppButton
                variant="outline"
                leftIcon={<AppIcon icon={Trash2} inheritColor />}
                onClick={() => onDelete(leaderNote)}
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
          {createdByUserDetails?.fullName ?? EMPTY_VALUE} ·{" "}
          {formatNoteTime(createdAt)}
          {isEdited && " · edited"}
        </p>
      </div>
    </SectionCard>
  );
};

export default LeaderNoteCard;
