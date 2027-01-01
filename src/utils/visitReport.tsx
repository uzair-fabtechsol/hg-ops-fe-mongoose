// IMPORTS
import extBold from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-700-normal.woff?url";
import extExtraBold from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-800-normal.woff?url";
import extRegular from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-400-normal.woff?url";
import extSemiBold from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-600-normal.woff?url";
import bold from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff?url";
import extraBold from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff?url";
import regular from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff?url";
import semiBold from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff?url";
import { Font, pdf } from "@react-pdf/renderer";

import VariationReportDocument from "@/components/pdf/VariationReportDocument";
import VisitReportDocument from "@/components/pdf/VisitReportDocument";
import {
  REPORT_FONT_FAMILIES,
  REPORT_LOGO_URL,
  REPORT_PHOTO_BATCH,
  REPORT_PHOTO_MAX_PIXELS,
  REPORT_PHOTO_QUALITY,
  REPORT_PHOTO_TIMEOUT_MS,
} from "@/constants/visitReport";
import type {
  VariationReportData,
  VisitReportData,
  VisitReportImages,
} from "@/types/visitReport";

// NOTE: import this file with import() only, so the PDF library is loaded when a report is made and not with the app

// CONSTANTS
const FONT_FILES = [
  [regular, semiBold, bold, extraBold],
  [extRegular, extSemiBold, extBold, extExtraBold],
];
const FONT_WEIGHTS = [400, 600, 700, 800];

REPORT_FONT_FAMILIES.forEach((family, familyIndex) =>
  Font.register({
    family,
    fonts: FONT_WEIGHTS.map((fontWeight, index) => ({
      src: FONT_FILES[familyIndex][index],
      fontWeight,
    })),
  }),
);
// Words are not split with a hyphen. A very long one, such as a link, may break anywhere so it stays on the page
Font.registerHyphenationCallback((word) =>
  word.length > 30 ? Array.from(word) : [word],
);

// HELPER FUNCTIONS
// Reads a picture and returns it as a smaller data URL
const loadImage = async (url: string, type: "image/jpeg" | "image/png") => {
  // NOTE: "no-store", as the browser may hold a copy from an <img>, which a script is not allowed to read
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(REPORT_PHOTO_TIMEOUT_MS),
  });

  if (!response.ok) throw new Error("A photo could not be read for the report");

  const bitmap = await createImageBitmap(await response.blob());
  const scale = Math.min(
    1,
    REPORT_PHOTO_MAX_PIXELS / Math.max(bitmap.width, bitmap.height),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return canvas.toDataURL(type, REPORT_PHOTO_QUALITY);
};

// The logo and the photos, ready to go into a PDF
const loadReportImages = async (photos: string[]) => {
  const images: VisitReportImages = {
    // The logo stays a PNG, to keep its transparent background
    [REPORT_LOGO_URL]: await loadImage(REPORT_LOGO_URL, "image/png"),
  };

  // A few at a time, so a tablet does not run out of memory
  for (let start = 0; start < photos.length; start += REPORT_PHOTO_BATCH) {
    await Promise.all(
      photos.slice(start, start + REPORT_PHOTO_BATCH).map(async (url) => {
        images[url] = await loadImage(url, "image/jpeg");
      }),
    );
  }

  return images;
};

// FUNCTION
// NOTE: a photo that cannot be read fails the whole report. It is saved only once, so it must not be saved with photos missing
export const createVisitReportPdf = async (data: VisitReportData) => {
  const { visit } = data;
  const images = await loadReportImages([
    ...visit.riskAssessments.flatMap((check) => check.photos),
    ...visit.beforePhotos,
    ...visit.afterPhotos,
    ...visit.leaderNotes.flatMap((note) => note.images),
  ]);

  return pdf(<VisitReportDocument {...data} images={images} />).toBlob();
};

// FUNCTION
// NOTE: it goes to the client, so a photo that cannot be read fails it too
export const createVariationReportPdf = async (data: VariationReportData) => {
  const images = await loadReportImages(data.variation.images);

  return pdf(<VariationReportDocument {...data} images={images} />).toBlob();
};
