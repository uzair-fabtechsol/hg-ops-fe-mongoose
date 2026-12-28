// IMPORTS
import { Text, View } from "@react-pdf/renderer";

import { REPORT_STYLES } from "@/constants/visitReport";
import type { ReportFieldsProps } from "@/types/visitReport";

// Labels and their values, three in a row
// CMP
const ReportFields = ({ fields }: ReportFieldsProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <View style={REPORT_STYLES.fields}>
      {fields.map(({ label, value }) => (
        <View key={label} style={REPORT_STYLES.field} wrap={false}>
          <Text style={REPORT_STYLES.label}>{label}</Text>
          <Text style={REPORT_STYLES.value}>{value}</Text>
        </View>
      ))}
    </View>
  );
};

export default ReportFields;
