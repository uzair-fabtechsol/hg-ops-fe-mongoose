// IMPORTS
import { ClipboardList, CloudOff } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppLoader from "@/components/common/AppLoader";
import EmptyState from "@/components/common/EmptyState";
import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import type { JobMethodStatementsTabProps } from "@/types/operative";
import type { ItemsListItem } from "@/types/ui";

// The method statement steps copied onto this visit when it was created
// CMP
const JobMethodStatementsTab = ({ visitId }: JobMethodStatementsTabProps) => {
  // VARS
  const { data, isPending, isError, refetch } = useGetJobVisitDetails(visitId);
  // NOTE: the copy is already in step order
  const items: ItemsListItem[] = (
    data?.data.jobVisit.methodStatements ?? []
  ).map(({ stepOrder, title, description }) => ({
    tag: String(stepOrder),
    title,
    description: description ?? "No description",
  }));

  // FUNCTIONS

  // JSX
  if (isPending) return <AppLoader />;

  if (isError)
    return (
      <EmptyState
        icon={CloudOff}
        title="The method statements could not be loaded"
        description="Check your connection and try again."
        action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
      />
    );

  if (items.length === 0)
    return (
      <EmptyState
        icon={ClipboardList}
        title="No method statements found"
        description="This visit has no method statement steps."
      />
    );

  return (
    <SectionCard
      title={`Method Statements (${items.length})`}
      icon={ClipboardList}
    >
      <ItemsList items={items} />
    </SectionCard>
  );
};

export default JobMethodStatementsTab;
