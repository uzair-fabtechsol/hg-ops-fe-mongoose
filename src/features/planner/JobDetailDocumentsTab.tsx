// IMPORTS
import { Camera, FileText } from "lucide-react";

import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import type { JobDetailData } from "@/types/planner";
import type { ItemsListItem } from "@/types/ui";

// TYPES
type JobDetailDocumentsTabProps = {
  job: JobDetailData;
};

// CMP CMP CMP
const JobDetailDocumentsTab = ({ job }: JobDetailDocumentsTabProps) => {
  // VARS
  const latestVisit = job.visits[0];

  const items: ItemsListItem[] = [
    ...job.documents.map(({ name, detail, size }): ItemsListItem => ({
      title: name,
      description: detail,
      icon: FileText,
      tone: "info",
      meta: size,
    })),
    // The photos are opened on the visit they were taken at
    ...(job.photoCount > 0 && latestVisit
      ? [
          {
            title: `Visit photos (${job.photoCount})`,
            description: "Captured on tablet, append-only",
            icon: Camera,
            tone: "info",
            action: {
              label: "View",
              to: `/planner/jobs/${job.ref}/visits/${latestVisit.number}`,
            },
          } satisfies ItemsListItem,
        ]
      : []),
  ];

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Documents" icon={FileText}>
      <ItemsList items={items} />
    </SectionCard>
  );
};

export default JobDetailDocumentsTab;
