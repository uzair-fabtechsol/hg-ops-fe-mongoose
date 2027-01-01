// IMPORTS
import { Document, Image, Page, Text, View } from "@react-pdf/renderer";

import { VARIATION_STATUS_BADGES } from "@/constants/jobVisit";
import {
  REPORT_BRAND_NAME,
  REPORT_LOGO_URL,
  REPORT_STYLES,
} from "@/constants/visitReport";
import type { VariationReportDocumentProps } from "@/types/visitReport";
import {
  camelToTitleCase,
  formatDateTime,
  formatUtcDate,
} from "@/utils/format";
import { dateTimeOrEmpty, getPhotoRows, orEmpty } from "@/utils/reportFormat";

import ReportFields from "./ReportFields";
import ReportJobSections from "./ReportJobSections";
import ReportPhotos from "./ReportPhotos";
import ReportSection from "./ReportSection";

// The PDF of one variation: the variation, then its visit, then the job. It holds no prices
// CMP
const VariationReportDocument = ({
  visit,
  job,
  variation,
  images,
}: VariationReportDocumentProps) => {
  // VARS
  const photoRows = getPhotoRows(variation.images);

  // FUNCTIONS

  // JSX
  return (
    <Document
      title={`${visit.code} variation`}
      author={REPORT_BRAND_NAME}
      subject={variation.title}
    >
      <Page size="A4" style={REPORT_STYLES.page}>
        <View style={REPORT_STYLES.banner}>
          <View style={REPORT_STYLES.logoBox}>
            <Image src={images[REPORT_LOGO_URL]} style={REPORT_STYLES.logo} />
          </View>
          <View>
            <Text style={REPORT_STYLES.brand}>{REPORT_BRAND_NAME}</Text>
            <Text style={REPORT_STYLES.bannerText}>Variation</Text>
          </View>
          <View style={REPORT_STYLES.bannerEnd}>
            <Text style={REPORT_STYLES.brand}>{visit.code}</Text>
            <Text style={REPORT_STYLES.bannerText}>
              {formatUtcDate(visit.visitDate)}
            </Text>
          </View>
        </View>

        <Text style={REPORT_STYLES.title}>{variation.title}</Text>

        <ReportSection title="Variation" canSplitFirst>
          <View>
            <ReportFields
              fields={[
                {
                  label: "Status",
                  value: VARIATION_STATUS_BADGES[variation.status].label,
                },
                {
                  label: "Submitted",
                  value: formatDateTime(variation.createdAt),
                },
              ]}
            />
            <View style={REPORT_STYLES.section}>
              <Text style={REPORT_STYLES.label}>Description</Text>
              <Text>{variation.description}</Text>
            </View>
          </View>
        </ReportSection>

        {photoRows.length > 0 && (
          <ReportSection title="Variation images">
            {photoRows.map((row) => (
              <ReportPhotos key={row[0]} photos={row} images={images} />
            ))}
          </ReportSection>
        )}

        <ReportSection title="Visit" keepTogether>
          <ReportFields
            fields={[
              { label: "Visit title", value: visit.title },
              { label: "Visit code", value: visit.code },
              { label: "Visit date", value: formatUtcDate(visit.visitDate) },
              { label: "Visit number", value: `#${visit.visitNumber}` },
              {
                label: "Visit type",
                value: camelToTitleCase(visit.jobVisitType),
              },
              {
                label: "Visit status",
                value: camelToTitleCase(visit.status),
              },
              {
                label: "Arrived at field",
                value: dateTimeOrEmpty(visit.arrivedAtFieldAt),
              },
              {
                label: "Gang code",
                value: orEmpty(
                  visit.gangSnapshot?.gangCode ?? visit.gangDetails?.gangCode,
                ),
              },
            ]}
          />
        </ReportSection>

        <ReportJobSections visit={visit} job={job} />

        <View style={REPORT_STYLES.footer} fixed>
          <Text>
            {REPORT_BRAND_NAME} · {visit.code}
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
};

export default VariationReportDocument;
