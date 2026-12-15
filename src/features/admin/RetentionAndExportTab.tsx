// IMPORTS
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";

import DeletionRequestsCard from "./DeletionRequestsCard";
import FullDataExportCard from "./FullDataExportCard";
import RetentionPeriodsForm from "./RetentionPeriodsForm";

// CMP CMP CMP
const RetentionAndExportTab = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Retention & export"
        pageDescription="Control how long data is kept, delete on request, and export everything in open formats. No lock-in."
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <RetentionPeriodsForm />
        <FullDataExportCard />
      </div>

      <DeletionRequestsCard />
    </PageFlexCol>
  );
};

export default RetentionAndExportTab;
