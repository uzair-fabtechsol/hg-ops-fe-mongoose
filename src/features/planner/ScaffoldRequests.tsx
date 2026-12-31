// IMPORTS
import { CloudOff, Eye, Layers } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import AppButton from "@/components/common/AppButton";
import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import AppPageLoader from "@/components/common/AppPageLoader";
import AppTable from "@/components/common/AppTable";
import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import {
  JOB_VISITS_PER_PAGE,
  TIMESHEET_VISIT_COLUMNS,
} from "@/constants/jobVisit";
import { useGetJobVisits } from "@/hooks/useJobVisitHook";
import type { JobVisitResponseData } from "@/response-types/jobVisitResponseType";
import type { AppTableColumn } from "@/types/ui";

// The job visits whose gang leader requested scaffolding, newest visit date first
// CMP
const ScaffoldRequests = () => {
  // VARS
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { data, isPending, isPlaceholderData, refetch } = useGetJobVisits({
    scaffoldingRequired: true,
    page,
    limit: JOB_VISITS_PER_PAGE,
    sortBy: "visitDate",
    sortOrder: "desc",
  });

  const columns: AppTableColumn<JobVisitResponseData>[] = [
    ...TIMESHEET_VISIT_COLUMNS,
    {
      key: "actions",
      label: "Actions",
      render: ({ _id, title, jobDetails }) => (
        <AppDropDownMenu
          label={`Actions for ${title}`}
          items={[
            {
              label: "View visit",
              icon: Eye,
              // NOTE: the visit page reads the visit by its own id, so it also opens when the job no longer exists
              onSelect: () =>
                navigate(
                  `/planner/jobs/${jobDetails?._id ?? "unknown"}/visits/${_id}`,
                ),
            },
          ]}
        />
      ),
    },
  ];

  // FUNCTIONS
  // The table, or what stands in its place
  const renderRequests = () => {
    if (!data) {
      return (
        <EmptyState
          icon={CloudOff}
          title="The scaffold requests could not be loaded"
          description="Check your connection and try again."
          action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
        />
      );
    }

    if (data.data.pagination.totalDocuments === 0) {
      return (
        <EmptyState
          icon={Layers}
          title="No scaffold requests"
          description="A visit appears here once its gang leader requests scaffolding."
        />
      );
    }

    return (
      <SectionCard title="Visits that need scaffolding" icon={Layers}>
        <AppTable
          columns={columns}
          data={data.data.jobVisits}
          serverPagination={{
            page,
            pageSize: JOB_VISITS_PER_PAGE,
            totalCount: data.data.pagination.totalDocuments,
            onPageChange: setPage,
            isLoading: isPlaceholderData,
          }}
        />
      </SectionCard>
    );
  };

  // JSX
  if (isPending) return <AppPageLoader />;

  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Scaffold requests"
        pageDescription="The job visits whose gang leader requested scaffolding."
      />

      {renderRequests()}
    </PageFlexCol>
  );
};

export default ScaffoldRequests;
