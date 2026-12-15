// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import AuditLogTab from "./AuditLogTab";
import RetentionAndExportTab from "./RetentionAndExportTab";

// CMP CMP CMP
const DataAndAudit = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "retention-and-export",
          label: "Retention & export",
          content: <RetentionAndExportTab />,
        },
        { value: "audit-log", label: "Audit log", content: <AuditLogTab /> },
      ]}
    />
  );
};

export default DataAndAudit;
