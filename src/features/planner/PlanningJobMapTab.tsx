// IMPORTS
import { lazy, Suspense, useMemo, useState } from "react";
import { Calendar, Map as MapIcon } from "lucide-react";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatusBadge from "@/components/common/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NO_REFERENCE_LABEL } from "@/constants/job";
import {
  JOB_MAP_LEGEND_ITEMS,
  JOB_MAP_STATUS_COLORS,
  JOB_MAP_STATUS_FILTERS,
  JOB_MAP_STATUS_LABELS,
  JOB_MAP_STATUS_TONES,
} from "@/constants/planner";
import { useGetJobs } from "@/hooks/useJobHook";
import type { JobMapFilter } from "@/types/planner";

const LocationMapCanvas = lazy(
  () => import("@/components/common/LocationMapCanvas"),
);

// CMP
const PlanningJobMapTab = () => {
  // VARS
  const [statusFilter, setStatusFilter] = useState<JobMapFilter>("all");
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const {
    data: jobsResponse,
    isPending: isLoadingJobs,
    isPlaceholderData,
    isError: isJobsError,
  } = useGetJobs(
    {
      jobType: "roofing",
      status: statusFilter === "all" ? undefined : statusFilter,
      limit: 100,
    },
    { fetchAllPages: true },
  );
  const isShowingPreviousJobs = isLoadingJobs || isPlaceholderData;
  const jobs = useMemo(
    () => (isShowingPreviousJobs ? [] : (jobsResponse?.data.jobs ?? [])),
    [isShowingPreviousJobs, jobsResponse],
  );
  const selectedJob = jobs.find((job) => job._id === selectedJobId);
  const mapMarkers = useMemo(
    () =>
      jobs.map((job) => ({
        id: job._id,
        location: job.location,
        color: JOB_MAP_STATUS_COLORS[job.status],
      })),
    [jobs],
  );

  // FUNCTIONS
  const handleStatusChange = (nextFilter: JobMapFilter) => {
    setStatusFilter(nextFilter);
    setSelectedJobId(null);
  };

  // JSX
  return (
    <PageFlexCol>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Job map"
        pageDescription="Roofing job locations by status. Job locations only: there is no live vehicle tracking."
        pageHeaderRightSection={
          <AppButton to="?tab=planning-board" variant="outline">
            <AppIcon icon={Calendar} inheritColor /> Planning board
          </AppButton>
        }
      />

      <div className="flex flex-col gap-4">
        {/* DIVIDER Status filter ------------------------- */}
        {/* NOTE: the list scrolls sideways on narrow screens instead of wrapping, because its height is fixed */}
        <div className="overflow-x-auto overflow-y-hidden">
          <SegmentedToggle
            options={JOB_MAP_STATUS_FILTERS}
            value={statusFilter}
            onChange={handleStatusChange}
            ariaLabel="Filter roofing jobs by status"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
          {/* DIVIDER Map ------------------------- */}
          <SectionCard
            title="Roofing jobs"
            icon={MapIcon}
            action={
              !isJobsError &&
              !isShowingPreviousJobs && (
                <span className="text-muted-foreground">
                  {jobs.length} {jobs.length === 1 ? "job" : "jobs"}
                </span>
              )
            }
          >
            {isJobsError ? (
              <AppAlert
                variant="danger"
                title="Roofing jobs could not be loaded"
                description="Refresh the page to try again."
              />
            ) : isShowingPreviousJobs ? (
              <AppLoader className="h-96" />
            ) : jobs.length === 0 ? (
              <div className="flex h-96 items-center justify-center rounded-sm border text-center text-muted-foreground">
                No roofing jobs match this status.
              </div>
            ) : (
              <Suspense fallback={<AppLoader className="h-96" />}>
                <LocationMapCanvas
                  location={null}
                  markers={mapMarkers}
                  selectedMarkerId={selectedJobId}
                  onMarkerSelect={setSelectedJobId}
                  fitMarkers
                  mapHeightClassName="h-96"
                  showCoordinates={false}
                />
              </Suspense>
            )}
          </SectionCard>

          <div className="flex flex-col gap-4">
            {/* DIVIDER Legend ------------------------- */}
            <Card className="rounded-sm">
              <CardHeader>
                <CardTitle className="font-semibold">Legend</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {JOB_MAP_LEGEND_ITEMS.map(({ status, label }) => (
                  <span key={status} className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-3 rounded-full"
                      style={{
                        backgroundColor: JOB_MAP_STATUS_COLORS[status],
                      }}
                    />
                    {label}
                  </span>
                ))}
              </CardContent>
            </Card>

            {/* DIVIDER Selected job ------------------------- */}
            <Card className="rounded-sm">
              <CardHeader>
                <CardTitle className="font-semibold">Selected job</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedJob ? (
                  <div className="flex flex-col items-start gap-3">
                    <div className="space-y-2">
                      <p className="font-semibold">{selectedJob.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedJob.code} ·{" "}
                        {selectedJob.connectReference ?? NO_REFERENCE_LABEL}
                      </p>
                      <p>{selectedJob.address}</p>
                      <StatusBadge
                        label={JOB_MAP_STATUS_LABELS[selectedJob.status]}
                        tone={JOB_MAP_STATUS_TONES[selectedJob.status]}
                      />
                      <p className="text-sm text-muted-foreground">
                        {selectedJob.location.lat.toFixed(5)},{" "}
                        {selectedJob.location.lng.toFixed(5)}
                      </p>
                    </div>
                    <AppButton
                      to={`/planner/jobs/${selectedJob._id}`}
                      size="sm"
                    >
                      Open job
                    </AppButton>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 py-5 text-muted-foreground">
                    <AppIcon icon={MapIcon} className="size-5" />
                    Select a job marker to see its details.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageFlexCol>
  );
};

export default PlanningJobMapTab;
