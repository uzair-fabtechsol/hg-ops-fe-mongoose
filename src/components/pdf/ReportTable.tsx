// IMPORTS
import { Text, View } from "@react-pdf/renderer";

import { REPORT_STYLES } from "@/constants/visitReport";
import type { ReportTableProps } from "@/types/visitReport";

// A table of the visit report. The column widths are percentages
// CMP
const ReportTable = ({
  columns,
  rows,
  emptyText,
  sectionTitle,
}: ReportTableProps) => {
  // VARS
  const heading = sectionTitle && (
    <Text style={REPORT_STYLES.sectionTitle}>{sectionTitle}</Text>
  );

  // FUNCTIONS
  const renderRow = (row: string[], key: number) => (
    <View key={key} style={REPORT_STYLES.row} wrap={false}>
      {columns.map(({ label, width }, index) => (
        <Text key={label} style={[REPORT_STYLES.cell, { width: `${width}%` }]}>
          {row[index]}
        </Text>
      ))}
    </View>
  );

  // JSX
  if (rows.length === 0) {
    return (
      <View wrap={false}>
        {heading}
        <Text style={REPORT_STYLES.muted}>{emptyText}</Text>
      </View>
    );
  }

  const [firstRow, ...otherRows] = rows;

  return (
    <View>
      {/* NOTE: the headings stay on the same page as the first row */}
      <View wrap={false}>
        {heading}
        <View style={[REPORT_STYLES.row, REPORT_STYLES.headRow]}>
          {columns.map(({ label, width }) => (
            <Text
              key={label}
              style={[
                REPORT_STYLES.cell,
                REPORT_STYLES.label,
                { width: `${width}%` },
              ]}
            >
              {label}
            </Text>
          ))}
        </View>
        {renderRow(firstRow, 0)}
      </View>
      {otherRows.map((row, index) => renderRow(row, index + 1))}
    </View>
  );
};

export default ReportTable;
