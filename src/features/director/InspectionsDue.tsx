// IMPORTS
import { Rows3 } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { INSPECTIONS_DUE } from "@/dummy-data/director/alertsAndActions";

// CMP CMP CMP
const InspectionsDue = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Inspections due" icon={Rows3}>
      <ItemsList items={INSPECTIONS_DUE} />
    </SectionCard>
  );
};

export default InspectionsDue;
