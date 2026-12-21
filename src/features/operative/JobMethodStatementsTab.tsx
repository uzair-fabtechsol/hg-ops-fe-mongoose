// IMPORTS
import { ClipboardList, CloudOff } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppLoader from "@/components/common/AppLoader";
import EmptyState from "@/components/common/EmptyState";
import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { useGetRoofingMethodStatements } from "@/hooks/useRoofingMethodStatementHook";
import type { ItemsListItem } from "@/types/ui";

// CMP
const JobMethodStatementsTab = () => {
  // VARS
  // NOTE: the API allows at most 100 per page, and a method has far fewer steps
  const {
    data: response,
    isPending,
    isError,
    refetch,
  } = useGetRoofingMethodStatements({
    status: "active",
    limit: 100,
  });
  const items: ItemsListItem[] = (
    response?.data.roofingMethodStatements ?? []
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
        description="No active method statement has been set up yet."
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
