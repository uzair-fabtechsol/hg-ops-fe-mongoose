// IMPORTS
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import { JOB_WORKSPACE_TABS } from "@/constants/operativeJob";
import { useGetJobDetails } from "@/hooks/useJobHook";
import type { JobWorkspaceProps } from "@/types/operative";

import JobMaterialsTab from "@/components/shared/JobMaterialsTab";
import JobAfterPhotosTab from "./JobAfterPhotosTab";
import JobBeforePhotosTab from "./JobBeforePhotosTab";
import JobLeaderNotesTab from "./JobLeaderNotesTab";
import JobPhotosTab from "@/components/shared/JobPhotosTab";
import JobRamsTab from "./JobRamsTab";
import JobSorTab from "@/components/shared/JobSorTab";
import Clock from "./Clock";
import JobSummaryTab from "./JobSummaryTab";
import OperativeJobInfo from "./OperativeJobInfo";
import OperativeJobVisitDetail from "./OperativeJobVisitDetail";

// One job of the day: its header and the tabs for the summary, photos, notes, materials, SOR codes and RAMS
// CMP
const JobWorkspace = ({ job, jobId, visitId }: JobWorkspaceProps) => {
  // VARS
  const [view, setView] = useState("clock");
  const { data } = useGetJobDetails(jobId);
  // NOTE: a private job has no SOR codes, so its tab shows only once the job is known to be a Connect job
  const tabs = JOB_WORKSPACE_TABS.filter(
    ({ value }) => value !== "sor" || data?.data.job.source === "connect",
  );

  // FUNCTIONS

  // JSX
  return (
    <PageFlexCol backButton>
      <OperativeJobInfo jobId={jobId} />

      <OperativeJobVisitDetail visitId={visitId} />

      <div className="overflow-x-auto overflow-y-hidden">
        <SegmentedToggle
          options={tabs}
          value={view}
          onChange={setView}
          ariaLabel="Job section"
        />
      </div>

      {view === "summary" && <JobSummaryTab job={job} onOpenTab={setView} />}
      {view === "photos" && <JobPhotosTab />}
      {view === "leaderNotes" && <JobLeaderNotesTab visitId={visitId} />}
      {view === "beforePhotos" && <JobBeforePhotosTab visitId={visitId} />}
      {view === "afterPhotos" && <JobAfterPhotosTab visitId={visitId} />}
      {view === "materials" && <JobMaterialsTab jobRef={job.ref} />}
      {view === "sor" && tabs.some(({ value }) => value === "sor") && (
        <JobSorTab
          sorLines={job.sorLines}
          backLabel="Back to work"
          onBack={() => setView("summary")}
        />
      )}
      {view === "rams" && <JobRamsTab visitId={visitId} />}
      {view === "clock" && <Clock visitId={visitId} />}
    </PageFlexCol>
  );
};

export default JobWorkspace;
