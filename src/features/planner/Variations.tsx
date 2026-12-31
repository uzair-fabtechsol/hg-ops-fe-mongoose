// IMPORTS
import { CloudOff, Eye, FileText } from "lucide-react";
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

// The job visits whose gang leader submitted a variation, newest visit date first
// CMP
const Variations = () => {
  // VARS
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { data, isPending, isPlaceholderData, refetch } = useGetJobVisits({
    variationRequired: true,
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
      render: ({ _id, title }) => (
        <AppDropDownMenu
          label={`Actions for ${title}`}
          items={[
            {
              label: "View visit",
              icon: Eye,
              onSelect: () => navigate(`/planner/variations/${_id}`),
            },
          ]}
        />
      ),
    },
  ];

  // FUNCTIONS
  // The table, or what stands in its place
  const renderVariations = () => {
    if (!data) {
      return (
        <EmptyState
          icon={CloudOff}
          title="The variations could not be loaded"
          description="Check your connection and try again."
          action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
        />
      );
    }

    if (data.data.pagination.totalDocuments === 0) {
      return (
        <EmptyState
          icon={FileText}
          title="No variations"
          description="A visit appears here once its gang leader submits a variation."
        />
      );
    }

    return (
      <SectionCard title="Visits with a variation" icon={FileText}>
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
        pageHeading="Variations"
        pageDescription="The job visits whose gang leader submitted a variation."
      />

      {renderVariations()}
    </PageFlexCol>
  );
};

export default Variations;
