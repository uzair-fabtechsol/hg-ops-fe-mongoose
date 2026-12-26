// IMPORTS
import { useState } from "react";

import ImageLightbox from "@/components/common/ImageLightbox";
import type { VisitPhotoGridProps } from "@/types/planner";

// Thumbnails of a visit's photos, each enlarged on click
// NOTE: the photos are presigned URLs that expire after 5 minutes, so they are only shown, never stored
// CMP
const VisitPhotoGrid = ({ photos, title, emptyText }: VisitPhotoGridProps) => {
  // VARS
  const [openedIndex, setOpenedIndex] = useState<number | null>(null);

  // FUNCTIONS

  // JSX
  if (photos.length === 0) {
    return <p className="text-muted-foreground">{emptyText}</p>;
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {photos.map((photo, index) => (
          <button
            key={photo}
            type="button"
            aria-label={`Enlarge ${title.toLowerCase()} ${index + 1}`}
            className="block w-full cursor-zoom-in rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            onClick={() => setOpenedIndex(index)}
          >
            <img
              src={photo}
              alt={`${title} ${index + 1}`}
              loading="lazy"
              className="aspect-square w-full rounded-md object-cover"
            />
          </button>
        ))}
      </div>

      <ImageLightbox
        open={openedIndex !== null}
        onClose={() => setOpenedIndex(null)}
        images={photos}
        startIndex={openedIndex ?? 0}
        title={title}
        altPrefix={title}
      />
    </>
  );
};

export default VisitPhotoGrid;
