// IMPORTS
import { Images } from "lucide-react";

import AppDialog from "@/components/common/AppDialog";
import ImageLightboxBody from "@/components/common/ImageLightboxBody";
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
  onDelete,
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
      {/* NOTE: the dialog unmounts its content when closed, so the body starts on the clicked image each time */}
      <ImageLightboxBody
        title={title}
        images={images}
        startIndex={startIndex}
        altPrefix={altPrefix}
        onDelete={onDelete}
      />
    </AppDialog>
  );
};

export default ImageLightbox;
