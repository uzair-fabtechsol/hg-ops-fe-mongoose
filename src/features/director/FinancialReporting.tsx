// IMPORTS
import { PoundSterling } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { FINANCIAL_REPORTING } from "@/dummy-data/director/groupPerformanceAndFinancialReporting";

// CMP CMP CMP
const FinancialReporting = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Financial reporting" icon={PoundSterling}>
      <ItemsList items={FINANCIAL_REPORTING} />
    </SectionCard>
  );
};

export default FinancialReporting;
