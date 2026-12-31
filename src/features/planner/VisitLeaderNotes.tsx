// IMPORTS
import VisitPhotoGrid from "@/components/common/VisitPhotoGrid";
import type { VisitLeaderNotesProps } from "@/types/planner";
import { formatDateTime } from "@/utils/format";

// The notes the gang leader wrote on the visit, oldest first
// CMP
const VisitLeaderNotes = ({ leaderNotes }: VisitLeaderNotesProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  if (leaderNotes.length === 0) {
    return <p className="text-muted-foreground">No notes were added.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {leaderNotes.map(
        ({
          _id,
          title,
          description,
          images,
          createdByUserDetails,
          createdAt,
        }) => (
          <li key={_id} className="flex flex-col gap-2 rounded-sm border p-3">
            <div>
              <p className="font-semibold wrap-break-word">{title}</p>
              <p className="text-xs text-muted-foreground">
                {createdByUserDetails?.fullName ?? "Unknown user"} ·{" "}
                {formatDateTime(createdAt)}
              </p>
            </div>
            <p className="whitespace-pre-wrap wrap-break-word">{description}</p>
            {images.length > 0 && (
              <VisitPhotoGrid photos={images} title="Note image" emptyText="" />
            )}
          </li>
        ),
      )}
    </ul>
  );
};

export default VisitLeaderNotes;
