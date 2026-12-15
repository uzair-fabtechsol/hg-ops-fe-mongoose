// IMPORTS
import { Link as LinkIcon } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { CLIENT_UPDATES } from "@/dummy-data/planner/clientUpdates";

// CMP CMP CMP
const ClientUpdatesSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard
      title="Client updates"
      icon={LinkIcon}
      action={
        <Button to="/planner/jobs" variant="link" size="xs">
          Connect checklist
        </Button>
      }
    >
      <ItemsList items={CLIENT_UPDATES} />
    </SectionCard>
  );
};

export default ClientUpdatesSection;
