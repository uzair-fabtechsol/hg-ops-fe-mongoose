// IMPORTS
import { Inbox } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import {
  NO_SUBMISSIONS,
  OPERATIVE_SUBMISSIONS,
} from "@/dummy-data/planner/operativeSubmissions";

// CMP CMP CMP
const OperativeSubmissionsSection = () => {
  // VARS
  const items =
    OPERATIVE_SUBMISSIONS.length > 0 ? OPERATIVE_SUBMISSIONS : [NO_SUBMISSIONS];

  // FUNCTIONS

  // JSX JSX JSX
  // TODO: add the "All" link to the notifications screen once it exists
  return (
    <SectionCard title="Operative submissions" icon={Inbox}>
      <ItemsList items={items} />
    </SectionCard>
  );
};

export default OperativeSubmissionsSection;
