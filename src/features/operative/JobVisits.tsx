// IMPORTS
import { CalendarDays } from "lucide-react";
import { useState } from "react";

import AppLoader from "@/components/common/AppLoader";
import AppPagination from "@/components/common/AppPagination";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { JOB_VISITS_PER_PAGE } from "@/constants/jobVisit";
import { useGetJobVisits } from "@/hooks/useJobVisitHook";
import type { JobVisitsProps } from "@/types/operative";
import { getUtcToday } from "@/utils/date";

import OperativeJobInfo from "./OperativeJobInfo";
import OperativeJobVisitCard from "./OperativeJobVisitCard";

// The visits of one job: the ongoing one, then today's, then the rest newest first
// CMP
const JobVisits = ({ jobId }: JobVisitsProps) => {
  // VARS
  const [page, setPage] = useState(1);
  const {
    data: visitsResponse,
    isPending: isLoadingList,
    isFetching,
  } = useGetJobVisits({ jobId, page, limit: JOB_VISITS_PER_PAGE });
  // NOTE: asked for on their own, so they stay on top even when the list has them on a later page
  const ongoing = useGetJobVisits({ jobId, status: "ongoing" });
  const todayDate = getUtcToday();
  const today = useGetJobVisits({
    jobId,
    visitDateFrom: todayDate,
    visitDateTo: todayDate,
  });
  const ongoingVisits = ongoing.data?.data.jobVisits ?? [];
  const ongoingIds = new Set(ongoingVisits.map((visit) => visit._id));
  // An ongoing visit of today is shown once, as ongoing
  const todayVisits = (today.data?.data.jobVisits ?? []).filter(
    (visit) => !ongoingIds.has(visit._id),
  );
  const topIds = new Set([
    ...ongoingIds,
    ...todayVisits.map((visit) => visit._id),
  ]);
  const listed = visitsResponse?.data.jobVisits ?? [];
  const otherVisits = listed.filter((visit) => !topIds.has(visit._id));
  const isLoadingVisits = isLoadingList || ongoing.isPending || today.isPending;
  const pagination = visitsResponse?.data.pagination;

  // FUNCTIONS

  // JSX
  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading="Job visits"
        pageDescription="Press Open visit to see its work"
      />

      <OperativeJobInfo jobId={jobId} />

      <SectionCard title="Visits" icon={CalendarDays}>
        {isLoadingVisits ? (
          <AppLoader />
        ) : (
          <div className="flex flex-col gap-5">
            {listed.length === 0 && topIds.size === 0 && (
              <p className="text-muted-foreground">
                This job has no visits yet.
              </p>
            )}
            {ongoingVisits.map((visit) => (
              <OperativeJobVisitCard
                key={visit._id}
                visit={visit}
                jobId={jobId}
                highlight="ongoing"
              />
            ))}
            {todayVisits.map((visit) => (
              <OperativeJobVisitCard
                key={visit._id}
                visit={visit}
                jobId={jobId}
                highlight="today"
              />
            ))}

            {topIds.size > 0 && otherVisits.length > 0 && (
              <h3 className="border-t pt-4 font-semibold text-muted-foreground">
                Other visits
              </h3>
            )}
            {otherVisits.map((visit) => (
              <OperativeJobVisitCard
                key={visit._id}
                visit={visit}
                jobId={jobId}
              />
            ))}

            {(pagination?.totalPages ?? 1) > 1 && (
              <AppPagination
                page={pagination?.page ?? page}
                pageCount={pagination?.totalPages ?? 1}
                onPageChange={setPage}
                isDisabled={isFetching}
              />
            )}
          </div>
        )}
      </SectionCard>
    </PageFlexCol>
  );
};

export default JobVisits;
