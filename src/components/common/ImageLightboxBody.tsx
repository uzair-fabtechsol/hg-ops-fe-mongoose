// IMPORTS
import { Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppCarousel from "@/components/common/AppCarousel";
import AppIcon from "@/components/common/AppIcon";
import type { ImageLightboxBodyProps } from "@/types/ui";

// The carousel of the lightbox, and the Delete button of the image on screen
// CMP
const ImageLightboxBody = ({
  title,
  images,
  startIndex,
  altPrefix,
  onDelete,
}: ImageLightboxBodyProps) => {
  // VARS
  const [current, setCurrent] = useState(startIndex);

  // FUNCTIONS
  const handleDelete = () => {
    const image = images[current];

    if (image) onDelete?.(image);
  };

  // JSX
  return (
    <>
      <AppCarousel
        ariaLabel={title}
        startIndex={startIndex}
        onIndexChange={setCurrent}
        slides={images.map((image, index) => (
          <img
            key={image}
            src={image}
            alt={`${altPrefix} ${index + 1}`}
            className="mx-auto max-h-[65dvh] w-auto max-w-full rounded-md object-contain"
          />
        ))}
      />
      {onDelete && (
        <div className="flex justify-center">
          <AppButton
            variant="outline"
            leftIcon={<AppIcon icon={Trash2} inheritColor />}
            onClick={handleDelete}
          >
            Delete photo
          </AppButton>
        </div>
      )}
    </>
  );
};

export default ImageLightboxBody;
