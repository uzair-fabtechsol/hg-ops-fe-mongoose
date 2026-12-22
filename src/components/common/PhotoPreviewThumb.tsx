// IMPORTS
import { useEffect, useState } from "react";

import type { PhotoPreviewThumbProps } from "@/types/ui";

// A small preview of a photo chosen on the device, shown from the file itself
// CMP
const PhotoPreviewThumb = ({ file }: PhotoPreviewThumbProps) => {
  // VARS
  const [url, setUrl] = useState<string | null>(null);

  // FUNCTIONS
  // NOTE: the file is read into a data URL, so there is no object URL to release. The state is set when the read ends.
  useEffect(() => {
    const reader = new FileReader();
    reader.onload = () => setUrl(String(reader.result));
    reader.readAsDataURL(file);

    return () => {
      reader.onload = null;
      reader.abort();
    };
  }, [file]);

  // JSX
  return (
    <div className="size-16 shrink-0 overflow-hidden rounded-md border bg-muted">
      {url && (
        <img src={url} alt={file.name} className="size-full object-cover" />
      )}
    </div>
  );
};

export default PhotoPreviewThumb;
