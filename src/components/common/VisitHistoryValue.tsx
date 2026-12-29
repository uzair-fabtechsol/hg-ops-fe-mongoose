// IMPORTS
import { useState } from "react";

import ImageLightbox from "@/components/common/ImageLightbox";
import { EMPTY_VALUE } from "@/constants/ui";
import type { VisitHistoryValueProps } from "@/types/shared";

// One old or new value of a change: its text, photos and file
// NOTE: the photos and file are presigned URLs that expire after 5 minutes, so they are only shown, never stored
// CMP
const VisitHistoryValue = ({ value, title }: VisitHistoryValueProps) => {
  // VARS
  const [openedIndex, setOpenedIndex] = useState<number | null>(null);
  const { lines, photos, fileUrl } = value;

  // FUNCTIONS

  // JSX
  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      {!lines.length && !photos.length && !fileUrl && (
        <span>{EMPTY_VALUE}</span>
      )}

      {lines.map((line, index) => (
        <span key={index} className="whitespace-pre-wrap wrap-break-word">
          {line}
        </span>
      ))}

      {photos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {photos.map((photo, index) => (
            <button
              key={photo}
              type="button"
              aria-label={`Enlarge photo ${index + 1}`}
              className="cursor-zoom-in rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              onClick={() => setOpenedIndex(index)}
            >
              <img
                src={photo}
                alt={`${title} ${index + 1}`}
                loading="lazy"
                className="size-16 rounded-md object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {fileUrl && (
        <a
          href={fileUrl}
          target="_blank"
          rel="noreferrer"
          className="text-primary underline"
        >
          Open file
        </a>
      )}

      <ImageLightbox
        open={openedIndex !== null}
        onClose={() => setOpenedIndex(null)}
        images={photos}
        startIndex={openedIndex ?? 0}
        title={title}
        altPrefix={title}
      />
    </div>
  );
};

export default VisitHistoryValue;
