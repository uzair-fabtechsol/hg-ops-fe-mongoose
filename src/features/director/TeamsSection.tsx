// IMPORTS
import CardGrid from "@/components/common/CardGrid";
import PageSection from "@/components/common/PageSection";
import TeamCard from "@/components/common/TeamCard";
import { TEAMS } from "@/dummy-data/director/teams";

import OperativesAndActiveJobs from "./OperativesAndActiveJobs";

// CMP CMP CMP
const TeamsSection = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageSection
      title="Teams"
      description="workload today and performance this month"
    >
      <CardGrid columns={4}>
        {TEAMS.map((team) => (
          <TeamCard key={team.name} {...team} />
        ))}
      </CardGrid>

      <OperativesAndActiveJobs />
    </PageSection>
  );
};

export default TeamsSection;
