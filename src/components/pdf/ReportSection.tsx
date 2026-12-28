// IMPORTS
import { Text, View } from "@react-pdf/renderer";
import { Children } from "react";

import { REPORT_STYLES } from "@/constants/visitReport";
import type { ReportSectionProps } from "@/types/visitReport";

// One titled part of the visit report. Each child is one block that stays on one page
// CMP
const ReportSection = ({
  title,
  children,
  keepTogether = false,
  canSplitFirst = false,
}: ReportSectionProps) => {
  // VARS
  const [firstBlock, ...otherBlocks] = Children.toArray(children);

  // FUNCTIONS

  // JSX
  return (
    <View style={REPORT_STYLES.section} wrap={!keepTogether}>
      {/* NOTE: a title is never left alone at the bottom of a page */}
      <View wrap={canSplitFirst}>
        <Text style={REPORT_STYLES.sectionTitle}>{title}</Text>
        {firstBlock}
      </View>
      {otherBlocks}
    </View>
  );
};

export default ReportSection;
