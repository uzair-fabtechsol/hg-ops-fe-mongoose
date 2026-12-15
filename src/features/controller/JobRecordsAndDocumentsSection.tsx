// IMPORTS
import { FileText } from "lucide-react";
import { useState } from "react";

import AppSearchBar from "@/components/common/AppSearchBar";
import AppTable from "@/components/common/AppTable";
import PageSection from "@/components/common/PageSection";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { JOB_RECORDS } from "@/dummy-data/controller/jobRecords";
import type { JobRecordRow } from "@/types/controller";
import type { AppTableColumn } from "@/types/ui";

// CONSTANTS
const COLUMNS: AppTableColumn<JobRecordRow>[] = [
  {
    key: "scaffold",
    label: "Scaffold",
    render: ({ scaffold, source }) => (
      <div className="flex flex-col">
        <span className="font-semibold">{scaffold}</span>
        <span className="text-muted-foreground">{source}</span>
      </div>
    ),
  },
  { key: "site", label: "Site" },
  { key: "stage", label: "Stage" },
  {
    key: "documents",
    label: "Documents on file",
    render: ({ documents }) =>
      documents.length === 0 ? (
        <span className="text-muted-foreground">None yet</span>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {documents.map((document) => (
            <StatusBadge key={document.label} {...document} />
          ))}
        </div>
      ),
  },
  {
    key: "action",
    label: "",
    align: "right",
    render: ({ scaffold }) => (
      <Button to={`/controller/scaffolds/${scaffold}`} variant="outline">
        Open record
      </Button>
    ),
  },
];

// CMP CMP CMP
const JobRecordsAndDocumentsSection = () => {
  // VARS
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const rows = JOB_RECORDS.filter(({ scaffold, source, site }) =>
    [scaffold, source, site].some((value) =>
      value.toLowerCase().includes(query),
    ),
  );

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      id="job-records-and-documents"
      title="Job records & documents"
      description="certificates and reports on file"
    >
      <SectionCard
        title="Scaffold records"
        icon={FileText}
        action={
          <Button to="/controller/erections?tab=scaffold-jobs" variant="link">
            All scaffold jobs →
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <AppSearchBar
            placeholder="Find a scaffold, site or roofing job, e.g. SC-0387 or Park Lane"
            onChange={setSearch}
            className="max-w-sm"
          />

          <AppTable columns={COLUMNS} data={rows} />

          <p className="text-muted-foreground">
            Certificates and reports appear here once the Controller has passed
            a handover or inspection. Open a record for its full history.
          </p>
        </div>
      </SectionCard>
    </PageSection>
  );
};

export default JobRecordsAndDocumentsSection;
