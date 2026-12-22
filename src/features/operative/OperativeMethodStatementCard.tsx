// IMPORTS
import { ListOrdered, Trash2 } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import SectionCard from "@/components/common/SectionCard";
import type { OperativeMethodStatementCardProps } from "@/types/operative";

// One method statement step copied onto the visit: its number, title and description
// CMP
const OperativeMethodStatementCard = ({
  methodStatement,
  onEdit,
  onDelete,
}: OperativeMethodStatementCardProps) => {
  // VARS
  const { stepOrder, title, description } = methodStatement;

  // FUNCTIONS

  // JSX
  return (
    <SectionCard
      title={`${stepOrder}. ${title}`}
      icon={ListOrdered}
      footer={
        (onEdit || onDelete) && (
          <div className="flex flex-wrap gap-2">
            {onEdit && (
              <AppButton
                variant="outline"
                onClick={() => onEdit(methodStatement)}
              >
                Edit
              </AppButton>
            )}
            {onDelete && (
              <AppButton
                variant="outline"
                leftIcon={<AppIcon icon={Trash2} inheritColor />}
                onClick={() => onDelete(methodStatement)}
              >
                Delete
              </AppButton>
            )}
          </div>
        )
      }
    >
      {/* Keeps the line breaks the user typed, and wraps a very long word */}
      <p className="text-muted-foreground wrap-anywhere whitespace-pre-line">
        {description ?? "No description"}
      </p>
    </SectionCard>
  );
};

export default OperativeMethodStatementCard;
