// IMPORTS
import { Images } from "lucide-react";

import AppCarousel from "@/components/common/AppCarousel";
import AppDialog from "@/components/common/AppDialog";
import type { ImageLightboxProps } from "@/types/ui";

// The images enlarged in a dialog, one at a time in a carousel, opening on the one that was clicked
// CMP
const ImageLightbox = ({
  open,
  onClose,
  images,
  startIndex = 0,
  title,
  altPrefix,
}: ImageLightboxProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={Images}
      title={title}
      size="screen"
    >
      {/* NOTE: the dialog unmounts its content when closed, so the carousel starts on the clicked image each time */}
      <AppCarousel
        ariaLabel={title}
        startIndex={startIndex}
        slides={images.map((image, index) => (
          <img
            key={image}
            src={image}
            alt={`${altPrefix} ${index + 1}`}
            className="mx-auto max-h-[65dvh] w-auto max-w-full rounded-md object-contain"
          />
        ))}
      />
    </AppDialog>
  );
};

export default ImageLightbox;
