// IMPORTS
import { Layers } from "lucide-react";

import ColorLegend from "@/components/common/ColorLegend";
import SectionCard from "@/components/common/SectionCard";
import StackedBar from "@/components/common/StackedBar";
import {
  JOB_PIPELINE,
  JOB_PIPELINE_LEGEND,
} from "@/dummy-data/director/operationsToday";

// CMP CMP CMP
const JobPipelineToday = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Job pipeline today" icon={Layers}>
      <div className="flex flex-col gap-4">
        {JOB_PIPELINE.map(({ company, summary, segments }) => (
          <div key={company} className="flex flex-col gap-2">
            <div className="flex flex-wrap justify-between gap-2">
              <b>{company}</b>
              <span className="text-muted-foreground">{summary}</span>
            </div>
            <StackedBar segments={segments} />
          </div>
        ))}

        <ColorLegend items={JOB_PIPELINE_LEGEND} />

        <p className="text-muted-foreground">
          The scaffolding bar is mostly amber because the approved erection
          backlog is 164.
        </p>
      </div>
    </SectionCard>
  );
};

export default JobPipelineToday;
