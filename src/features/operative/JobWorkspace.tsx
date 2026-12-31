// IMPORTS
import { History } from "lucide-react";
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
import PageFlexCol from "@/components/common/PageFlexCol";
import SectionCard from "@/components/common/SectionCard";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import VisitHistory from "@/components/common/VisitHistory";
import {
  JOB_WORKSPACE_TABS,
  VISIT_BLOCKED_STEP,
} from "@/constants/operativeJob";
import { useGetMe } from "@/hooks/useAuthHook";
import { useGetJobDetails } from "@/hooks/useJobHook";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import type { JobWorkspaceProps } from "@/types/operative";
import { hasArrivedAtField, isVisitBlocked } from "@/utils/visitTimer";

import JobMaterialsTab from "./JobMaterialsTab";
import JobAfterPhotosTab from "./JobAfterPhotosTab";
import JobBeforePhotosTab from "./JobBeforePhotosTab";
import JobLeaderNotesTab from "./JobLeaderNotesTab";
import JobRamsTab from "./JobRamsTab";
import JobSorTab from "./JobSorTab";
import JobVariationsTab from "./JobVariationsTab";
import Clock from "./Clock";
import OperativeJobInfo from "./OperativeJobInfo";
import OperativeJobVisitDetail from "./OperativeJobVisitDetail";
import VisitSummaryCard from "./VisitSummaryCard";

// One job of the day: its header and the tabs for the summary, photos, notes, variations, materials, SOR codes and RAMS
// CMP
const JobWorkspace = ({ jobId, visitId }: JobWorkspaceProps) => {
  // VARS
  const [view, setView] = useState("clock");
  const { data } = useGetJobDetails(jobId);
  const me = useGetMe().data?.data;
  const visit = useGetJobVisitDetails(visitId).data?.data.jobVisit;
  // NOTE: the server gives the SOR codes, the visit summary and the van stock to the gang leader only, and a private job has no SOR codes
  const isLeader = Boolean(me?.isGangLeader);
  const showsSor = isLeader && data?.data.job.source === "connect";
  const tabs = JOB_WORKSPACE_TABS.filter(
    ({ value }) =>
      (value !== "sor" || showsSor) &&
      ((value !== "summary" && value !== "materials") || isLeader),
  );

  // NOTE: the Clock tab, where the arrival is submitted, has its own note. A variation needs no arrival
  const showsArrivalAlert =
    view !== "clock" &&
    view !== "variations" &&
    visit?.status === "ongoing" &&
    !hasArrivedAtField(visit);

  // FUNCTIONS

  // JSX
  return (
    <PageFlexCol backButton>
      <OperativeJobInfo jobId={jobId} />

      <OperativeJobVisitDetail visitId={visitId} />

      {isVisitBlocked(visit) && (
        <AppAlert
          variant="danger"
          title="Visit blocked"
          description={
            <>
              {visit?.plannerBlock.reason}
              <br />
              {VISIT_BLOCKED_STEP}.
            </>
          }
        />
      )}

      <div className="overflow-x-auto overflow-y-hidden">
        <SegmentedToggle
          options={tabs}
          value={view}
          onChange={setView}
          ariaLabel="Job section"
        />
      </div>

      {showsArrivalAlert && (
        <AppAlert
          variant="warning"
          title="Arrival at the field not submitted"
          description="No work can be recorded until the gang leader submits it on the Clock tab."
        />
      )}

      {view === "summary" && <VisitSummaryCard visitId={visitId} />}
      {view === "leaderNotes" && <JobLeaderNotesTab visitId={visitId} />}
      {view === "variations" && <JobVariationsTab visitId={visitId} />}
      {view === "beforePhotos" && <JobBeforePhotosTab visitId={visitId} />}
      {view === "afterPhotos" && <JobAfterPhotosTab visitId={visitId} />}
      {view === "materials" && isLeader && (
        <JobMaterialsTab visitId={visitId} />
      )}
      {view === "sor" && showsSor && <JobSorTab visitId={visitId} />}
      {view === "rams" && <JobRamsTab visitId={visitId} />}
      {view === "clock" && <Clock visitId={visitId} />}

      {/* NOTE: the server gives the history to the gang leader only */}
      {isLeader && (
        <SectionCard title="Visit history" icon={History}>
          <VisitHistory visitId={visitId} />
        </SectionCard>
      )}
    </PageFlexCol>
  );
};

export default JobWorkspace;
