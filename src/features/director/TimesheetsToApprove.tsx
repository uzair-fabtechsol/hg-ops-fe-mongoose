// IMPORTS
import { FileText } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { TIMESHEETS_TO_APPROVE } from "@/dummy-data/director/alertsAndActions";

// CMP CMP CMP
const TimesheetsToApprove = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Timesheets to approve" icon={FileText}>
      <ItemsList items={TIMESHEETS_TO_APPROVE} />
    </SectionCard>
  );
};

export default TimesheetsToApprove;
