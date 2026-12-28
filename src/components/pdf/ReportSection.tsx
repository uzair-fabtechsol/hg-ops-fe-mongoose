// IMPORTS
import { Text, View } from "@react-pdf/renderer";

import { REPORT_STYLES } from "@/constants/visitReport";
import type { ReportSectionProps } from "@/types/visitReport";

// One titled part of the visit report
// CMP
const ReportSection = ({
  title,
  children,
  keepTogether = false,
}: ReportSectionProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <View style={REPORT_STYLES.section} wrap={!keepTogether}>
      {/* NOTE: a title is never left alone at the bottom of a page */}
      <Text style={REPORT_STYLES.sectionTitle} minPresenceAhead={90}>
        {title}
      </Text>
      {children}
    </View>
  );
};

export default ReportSection;
