// IMPORTS
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatusBadge from "@/components/common/StatusBadge";
import type { OperativeJob } from "@/types/operative";

import JobMaterialsTab from "@/components/shared/JobMaterialsTab";
import JobNotesTab from "@/components/shared/JobNotesTab";
import JobPhotosTab from "@/components/shared/JobPhotosTab";
import JobRamsTab from "./JobRamsTab";
import JobSorTab from "@/components/shared/JobSorTab";
import JobSummaryTab from "./JobSummaryTab";
import JobVisitsTab from "./JobVisitsTab";

// TYPES
type JobWorkspaceProps = {
  job: OperativeJob;
};

// CONSTANTS
const TABS = [
  { value: "summary", label: "Summary" },
  { value: "photos", label: "Photos" },
  { value: "notes", label: "Notes" },
  { value: "materials", label: "Materials" },
  { value: "sor", label: "SOR" },
  { value: "rams", label: "RAMS" },
  { value: "visits", label: "Visits" },
];

// One job of the day: its header and the tabs for the summary, photos, notes, materials, SOR codes and RAMS
// CMP CMP CMP
const JobWorkspace = ({ job }: JobWorkspaceProps) => {
  // VARS
  const [view, setView] = useState("summary");

  // FUNCTIONS

  // JSX JSX JSX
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

      <div className="overflow-x-auto overflow-y-hidden">
        <SegmentedToggle
          options={TABS}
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
      {view === "visits" && <JobVisitsTab jobRef={job.ref} />}
    </PageFlexCol>
  );
};

export default JobWorkspace;
