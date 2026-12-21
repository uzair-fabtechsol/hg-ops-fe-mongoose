// IMPORTS
import { CloudOff, HardHat } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppLoader from "@/components/common/AppLoader";
import EmptyState from "@/components/common/EmptyState";
import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import type { JobRiskAssessmentsTabProps } from "@/types/operative";
import type { ItemsListItem } from "@/types/ui";

// The risk assessment checks copied onto this visit when it was created
// CMP
const JobRiskAssessmentsTab = ({ visitId }: JobRiskAssessmentsTabProps) => {
  // VARS
  const { data, isPending, isError, refetch } = useGetJobVisitDetails(visitId);
  const items: ItemsListItem[] = (
    data?.data.jobVisit.riskAssessments ?? []
  ).map(
    (
      { hazardTitle, questionText, helpText, isCritical, isPhotoRequired },
      index,
    ) => ({
      tag: String(index + 1),
      title: `${hazardTitle}: ${questionText}`,
      description: `${helpText ?? "No help text"}${isPhotoRequired ? " · photo asked" : ""}`,
      badge: isCritical
        ? { label: "Critical", tone: "danger" }
        : { label: "Standard", tone: "neutral" },
    }),
  );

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

  if (items.length === 0)
    return (
      <EmptyState
        icon={HardHat}
        title="No risk assessments found"
        description="This visit has no risk assessment checks."
      />
    );

  return (
    <SectionCard title={`Risk Assessments (${items.length})`} icon={HardHat}>
      <ItemsList items={items} />
    </SectionCard>
  );
};

export default JobRiskAssessmentsTab;
