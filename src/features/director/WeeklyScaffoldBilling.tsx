// IMPORTS
import { ArrowRight, Receipt } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { WEEKLY_BILLING } from "@/dummy-data/director/needsAttention";

// CMP CMP CMP
const WeeklyScaffoldBilling = () => {
  // VARS
  const { message, amount, details } = WEEKLY_BILLING;

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Weekly scaffold billing" icon={Receipt}>
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">{message}</p>
        <p className="text-4xl font-bold">{amount}</p>
        <p className="text-muted-foreground">{details}</p>
        <Button to="/director/scaffold-billing" className="mt-2 w-fit">
          Open batch <ArrowRight />
        </Button>
      </div>
    </SectionCard>
  );
};

export default WeeklyScaffoldBilling;
