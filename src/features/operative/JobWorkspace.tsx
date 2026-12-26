// IMPORTS
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import { JOB_WORKSPACE_TABS } from "@/constants/operativeJob";
import { useGetMe } from "@/hooks/useAuthHook";
import { useGetJobDetails } from "@/hooks/useJobHook";
import type { JobWorkspaceProps } from "@/types/operative";

import JobMaterialsTab from "./JobMaterialsTab";
import JobAfterPhotosTab from "./JobAfterPhotosTab";
import JobBeforePhotosTab from "./JobBeforePhotosTab";
import JobLeaderNotesTab from "./JobLeaderNotesTab";
import JobRamsTab from "./JobRamsTab";
import JobSorTab from "./JobSorTab";
import Clock from "./Clock";
import OperativeJobInfo from "./OperativeJobInfo";
import OperativeJobVisitDetail from "./OperativeJobVisitDetail";
import VisitSummaryCard from "./VisitSummaryCard";

// One job of the day: its header and the tabs for the summary, photos, notes, materials, SOR codes and RAMS
// CMP
const JobWorkspace = ({ jobId, visitId }: JobWorkspaceProps) => {
  // VARS
  const [view, setView] = useState("clock");
  const { data } = useGetJobDetails(jobId);
  const me = useGetMe().data?.data;
  // NOTE: the server gives the SOR codes, the visit summary and the van stock to the gang leader only, and a private job has no SOR codes
  const isLeader = Boolean(me?.isGangLeader);
  const showsSor = isLeader && data?.data.job.source === "connect";
  const tabs = JOB_WORKSPACE_TABS.filter(
    ({ value }) =>
      (value !== "sor" || showsSor) &&
      ((value !== "summary" && value !== "materials") || isLeader),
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

      {view === "summary" && <VisitSummaryCard visitId={visitId} />}
      {view === "leaderNotes" && <JobLeaderNotesTab visitId={visitId} />}
      {view === "beforePhotos" && <JobBeforePhotosTab visitId={visitId} />}
      {view === "afterPhotos" && <JobAfterPhotosTab visitId={visitId} />}
      {view === "materials" && isLeader && (
        <JobMaterialsTab visitId={visitId} />
      )}
      {view === "sor" && showsSor && <JobSorTab visitId={visitId} />}
      {view === "rams" && <JobRamsTab visitId={visitId} />}
      {view === "clock" && <Clock visitId={visitId} />}
    </PageFlexCol>
  );
};

export default JobWorkspace;
