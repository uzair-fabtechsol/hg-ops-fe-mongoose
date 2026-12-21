// IMPORTS
import { CloudOff, HardHat } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppLoader from "@/components/common/AppLoader";
import EmptyState from "@/components/common/EmptyState";
import CardGrid from "@/components/common/CardGrid";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import OperativeRiskAssessmentCard from "./OperativeRiskAssessmentCard";
import type { JobRiskAssessmentsTabProps } from "@/types/operative";

// The risk assessment checks copied onto this visit when it was created
// CMP
const JobRiskAssessmentsTab = ({ visitId }: JobRiskAssessmentsTabProps) => {
  // VARS
  const { data, isPending, isError, refetch } = useGetJobVisitDetails(visitId);
  const riskAssessments = data?.data.jobVisit.riskAssessments ?? [];

  // FUNCTIONS

  // JSX
  if (isPending) return <AppLoader />;

  if (isError)
    return (
      <EmptyState
        icon={CloudOff}
        title="The risk assessments could not be loaded"
        description="Check your connection and try again."
        action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
      />
    );

  if (riskAssessments.length === 0)
    return (
      <EmptyState
        icon={HardHat}
        title="No risk assessments found"
        description="This visit has no risk assessment checks."
      />
    );

  return (
    <CardGrid columns={2}>
      {riskAssessments.map((riskAssessment) => (
        <OperativeRiskAssessmentCard
          key={riskAssessment.riskAssessmentId}
          riskAssessment={riskAssessment}
        />
      ))}
    </CardGrid>
  );
};

export default JobRiskAssessmentsTab;
