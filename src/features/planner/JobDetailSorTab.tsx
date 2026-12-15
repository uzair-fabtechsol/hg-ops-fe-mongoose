// IMPORTS
import { List } from "lucide-react";

import AppTable from "@/components/common/AppTable";
import KeyValueList from "@/components/common/KeyValueList";
import SectionCard from "@/components/common/SectionCard";
import type { JobDetailData, JobSorLine } from "@/types/planner";
import type { AppTableColumn } from "@/types/ui";
import { formatExactMoney, formatMoney } from "@/utils/format";

// TYPES
type JobDetailSorTabProps = {
  job: JobDetailData;
};

// CONSTANTS
const COLUMNS: AppTableColumn<JobSorLine>[] = [
  { key: "code", label: "SOR code" },
  { key: "description", label: "Description" },
  { key: "quantity", label: "Qty", align: "right" },
  {
    key: "rate",
    label: "Rate",
    align: "right",
    render: ({ rate }) => formatExactMoney(rate),
  },
  {
    key: "value",
    label: "Value",
    align: "right",
    render: ({ quantity, rate }) => formatExactMoney(quantity * rate),
  },
];

// CMP CMP CMP
const JobDetailSorTab = ({ job }: JobDetailSorTabProps) => {
  // VARS
  const isPrivate = job.kind === "private";

  // FUNCTIONS

  // JSX JSX JSX
  if (isPrivate) {
    return (
      <SectionCard title="Price" icon={List}>
        <div className="flex flex-col gap-3">
          <KeyValueList
            items={[
              {
                label: "Fixed price",
                value: `${formatMoney(job.value)} excl. VAT`,
              },
            ]}
          />
          <p className="text-muted-foreground">
            Fixed price job. SOR lines are optional and not used to price it.
          </p>
        </div>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="Schedule of rates lines" icon={List}>
      <div className="flex flex-col gap-3">
        <AppTable columns={COLUMNS} data={job.sorLines} />
        <p className="text-right font-bold">
          Total {formatExactMoney(job.value)}
        </p>
      </div>
    </SectionCard>
  );
};

export default JobDetailSorTab;
