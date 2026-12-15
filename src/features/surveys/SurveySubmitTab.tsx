// IMPORTS
import { ArrowRight, Check, Clock } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import type { ItemsListItem } from "@/types/ui";

// TYPES
type SurveySubmitTabProps = {
  counts: {
    notes: number;
    photos: number;
    works: number;
    sor: number;
    scaffold: number;
    variations: number;
  };
  isLocked: boolean;
  onSubmit: () => void;
};

// CMP CMP CMP
const SurveySubmitTab = ({
  counts,
  isLocked,
  onSubmit,
}: SurveySubmitTabProps) => {
  // VARS
  // The first two parts are required, the rest are optional
  const parts = [
    { title: "Survey notes", count: counts.notes, isRequired: true },
    { title: "Photographs", count: counts.photos, isRequired: true },
    { title: "Recommended works", count: counts.works, isRequired: false },
    { title: "Draft SOR lines", count: counts.sor, isRequired: false },
    { title: "Scaffold requests", count: counts.scaffold, isRequired: false },
    {
      title: "Proposed variations",
      count: counts.variations,
      isRequired: false,
    },
  ];

  const items: ItemsListItem[] = parts.map(({ title, count, isRequired }) => ({
    title,
    description:
      count > 0 ? "Added" : isRequired ? "Required" : "Optional, none added",
    icon: count > 0 ? Check : Clock,
    tone: count > 0 ? "success" : "warning",
  }));

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Submit to the planners" icon={Check}>
      <div className="flex flex-col gap-4">
        <ItemsList items={items} />

        <p className="text-muted-foreground">
          Submitting sends everything above to the planners as a <b>proposal</b>{" "}
          and locks it while they review it. Nothing is final until they approve
          it. You need at least one note and one photograph.
        </p>

        {!isLocked && (
          <Button fullWidth rightIcon={<ArrowRight />} onClick={onSubmit}>
            Submit proposal to the planners
          </Button>
        )}
      </div>
    </SectionCard>
  );
};

export default SurveySubmitTab;
