// IMPORTS
import { FileText, Lock } from "lucide-react";

import KeyValueList from "@/components/common/KeyValueList";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { MetricItem } from "@/types/ui";

// TYPES
type JobHistoryRecordProps = {
  items: MetricItem[];
  note?: string;
};

// CMP CMP CMP
const JobHistoryRecord = ({ items, note }: JobHistoryRecordProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Record" icon={FileText}>
      <div className="flex flex-col gap-4">
        <KeyValueList items={items} />
        {note && (
          <Alert>
            <Lock />
            <AlertDescription>{note}</AlertDescription>
          </Alert>
        )}
      </div>
    </SectionCard>
  );
};

export default JobHistoryRecord;
