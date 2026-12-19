// IMPORTS
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatusBadge from "@/components/common/StatusBadge";
import { JOB_WORKSPACE_TABS } from "@/constants/operativeJob";
import type { JobWorkspaceProps } from "@/types/operative";

import JobMaterialsTab from "@/components/shared/JobMaterialsTab";
import JobNotesTab from "@/components/shared/JobNotesTab";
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

  // FUNCTIONS

  // JSX
  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading={job.address}
        pageDescription={`${job.ref} · ${job.client}`}
        pageHeaderRightSection={
          <div className="flex gap-2">
            {/* TODO: show the live RAMS and visit state of the job once the API is available */}
            <StatusBadge label="RAMS not done yet" tone="warning" />
            <StatusBadge label="Scheduled" tone="neutral" />
          </div>
        }
      />

      <OperativeJobInfo jobId={jobId} />

      <OperativeJobVisitDetail visitId={visitId} />

      <div className="overflow-x-auto overflow-y-hidden">
        <SegmentedToggle
          options={JOB_WORKSPACE_TABS}
          value={view}
          onChange={setView}
          ariaLabel="Job section"
        />
      </div>

      {view === "summary" && <JobSummaryTab job={job} onOpenTab={setView} />}
      {view === "photos" && <JobPhotosTab />}
      {view === "notes" && <JobNotesTab />}
      {view === "materials" && <JobMaterialsTab jobRef={job.ref} />}
      {view === "sor" && (
        <JobSorTab
          sorLines={job.sorLines}
          backLabel="Back to work"
          onBack={() => setView("summary")}
        />
      )}
      {view === "rams" && <JobRamsTab job={job} />}
      {view === "clock" && <Clock visitId={visitId} />}
    </PageFlexCol>
  );
};

export default JobWorkspace;
