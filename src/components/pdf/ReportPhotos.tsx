// IMPORTS
import { Image, View } from "@react-pdf/renderer";

import { REPORT_STYLES } from "@/constants/visitReport";
import type { ReportPhotosProps } from "@/types/visitReport";

// Photos of the visit, three in a row
// CMP
const ReportPhotos = ({ photos, images }: ReportPhotosProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  if (photos.length === 0) return null;

  return (
    <View style={REPORT_STYLES.photos} wrap={false}>
      {photos.map((photo) => (
        <Image key={photo} src={images[photo]} style={REPORT_STYLES.photo} />
      ))}
    </View>
  );
};

export default ReportPhotos;
