// IMPORTS
import { ListOrdered } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import type { OperativeMethodStatementCardProps } from "@/types/operative";

// One method statement step copied onto the visit: its number, title and description
// CMP
const OperativeMethodStatementCard = ({
  methodStatement,
}: OperativeMethodStatementCardProps) => {
  // VARS
  const { stepOrder, title, description } = methodStatement;

  // FUNCTIONS

  // JSX
  return (
    <SectionCard title={`${stepOrder}. ${title}`} icon={ListOrdered}>
      {/* Keeps the line breaks the user typed, and wraps a very long word */}
      <p className="text-muted-foreground wrap-anywhere whitespace-pre-line">
        {description ?? "No description"}
      </p>
    </SectionCard>
  );
};

export default OperativeMethodStatementCard;
