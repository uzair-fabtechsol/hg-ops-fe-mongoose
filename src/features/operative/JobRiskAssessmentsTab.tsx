// IMPORTS
import { CloudOff, HardHat } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppLoader from "@/components/common/AppLoader";
import EmptyState from "@/components/common/EmptyState";
import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { useGetRoofingRiskAssessments } from "@/hooks/useRoofingRiskAssessmentHook";
import type { ItemsListItem } from "@/types/ui";

// CMP
const JobRiskAssessmentsTab = () => {
  // VARS
  // NOTE: the API allows at most 100 per page, and the roofing checklist is far shorter
  const {
    data: response,
    isPending,
    isError,
    refetch,
  } = useGetRoofingRiskAssessments({
    status: "active",
    limit: 100,
  });
  const items: ItemsListItem[] = (
    response?.data.roofingRiskAssessments ?? []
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
        description="No active risk assessment has been set up yet."
      />
    );

  return (
    <SectionCard title={`Risk Assessments (${items.length})`} icon={HardHat}>
      <ItemsList items={items} />
    </SectionCard>
  );
};

export default JobRiskAssessmentsTab;
