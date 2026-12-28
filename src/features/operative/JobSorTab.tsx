// IMPORTS
import { CloudOff, PencilLine, Tag } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import AppLoader from "@/components/common/AppLoader";
import AppSearchBar from "@/components/common/AppSearchBar";
import AppTable from "@/components/common/AppTable";
import EmptyState from "@/components/common/EmptyState";
import SectionCard from "@/components/common/SectionCard";
import { Badge } from "@/components/ui/badge";
import { JOB_SOR_LINES_PER_PAGE } from "@/constants/operativeJob";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  useGetJobVisitDetails,
  useGetJobVisitSorLines,
} from "@/hooks/useJobVisitHook";
import type { JobVisitSorLine } from "@/response-types/jobVisitResponseType";
import type { JobSorTabProps } from "@/types/operative";
import type { AppTableColumn } from "@/types/ui";
import { getSorUnitLabel } from "@/utils/sorLine";
import { canShowAddVisitRams, getVisitWorkStep } from "@/utils/visitTimer";

import SorListDialog from "./SorListDialog";
import SorQuantityDialog from "./SorQuantityDialog";

// The SOR lines of this visit, and the quantity done of each. The gang leader records them.
// CMP
const JobSorTab = ({ visitId }: JobSorTabProps) => {
  // VARS
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [recording, setRecording] = useState<JobVisitSorLine | null>(null);
  const [isListOpen, setIsListOpen] = useState(false);
  const me = useGetMe().data?.data;
  const visit = useGetJobVisitDetails(visitId).data?.data.jobVisit;
  const { data, isPending, isError, isPlaceholderData, refetch } =
    useGetJobVisitSorLines(visitId, {
      page,
      limit: JOB_SOR_LINES_PER_PAGE,
      search: search || undefined,
    });
  const sorLines = data?.data.sorLines;
  const pagination = data?.data.pagination;

  // NOTE: what still has to be done before the server accepts this work
  const missingStep = getVisitWorkStep(visit, "work");
  // NOTE: the server records a quantity only from the leader, on a planned visit whose timer is started and not stopped
  const isLeader = canShowAddVisitRams(visit, me?.isGangLeader ?? false);
  const canRecord = isLeader && missingStep === null;

  const columns: AppTableColumn<JobVisitSorLine>[] = [
    { key: "code", label: "Code" },
    { key: "description", label: "Description" },
    {
      key: "unit",
      label: "Unit",
      render: ({ unit }) => getSorUnitLabel(unit),
    },
    {
      key: "isExtra",
      label: "Type",
      render: ({ isExtra }) => (
        <Badge variant={isExtra ? "default" : "secondary"}>
          {isExtra ? "Extra" : "Contract"}
        </Badge>
      ),
    },
    { key: "quantity", label: "Quantity done" },
    ...(canRecord
      ? [
          {
            key: "actions",
            label: "Actions",
            align: "right" as const,
            render: (line: JobVisitSorLine) => (
              <AppDropDownMenu
                label={`Actions for ${line.code}`}
                items={[
                  {
                    label: "Record quantity",
                    icon: PencilLine,
                    onSelect: () => setRecording(line),
                  },
                ]}
              />
            ),
          },
        ]
      : []),
  ];

  // FUNCTIONS
  // A new search starts again from the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // JSX
  if (isPending) return <AppLoader />;

  if (isError) {
    return (
      <EmptyState
        icon={CloudOff}
        title="The SOR lines could not be loaded"
        description="Check your connection and try again."
        action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
      />
    );
  }

  // NOTE: the API sends null for a job without a contract
  if (!sorLines) {
    return (
      <EmptyState
        icon={Tag}
        title="No SOR codes for this job"
        description="SOR codes apply only to a job with a contract."
      />
    );
  }

  return (
    <>
      <SectionCard
        title="SOR lines"
        icon={Tag}
        action={
          <AppButton onClick={() => setIsListOpen(true)}>
            Add SOR from the list
          </AppButton>
        }
      >
        <div className="flex flex-col gap-4">
          <AppSearchBar
            placeholder="Code or description"
            onChange={handleSearchChange}
          />

          {isLeader && missingStep && (
            <p className="text-muted-foreground">{missingStep} first.</p>
          )}

          <AppTable
            columns={columns}
            data={sorLines}
            serverPagination={{
              page,
              pageSize: JOB_SOR_LINES_PER_PAGE,
              totalCount: pagination?.totalDocuments ?? 0,
              onPageChange: setPage,
              isLoading: isPlaceholderData,
            }}
          />
        </div>
      </SectionCard>

      {isListOpen && (
        <SorListDialog
          visitId={visitId}
          canAdd={canRecord}
          onClose={() => setIsListOpen(false)}
        />
      )}

      {recording && (
        <SorQuantityDialog
          visitId={visitId}
          line={recording}
          onClose={() => setRecording(null)}
        />
      )}
    </>
  );
};

export default JobSorTab;
