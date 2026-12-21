// IMPORTS
import { ClipboardList, CloudOff } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppLoader from "@/components/common/AppLoader";
import EmptyState from "@/components/common/EmptyState";
import CardGrid from "@/components/common/CardGrid";
import { useGetJobVisitDetails } from "@/hooks/useJobVisitHook";
import OperativeMethodStatementCard from "./OperativeMethodStatementCard";
import type { JobMethodStatementsTabProps } from "@/types/operative";

// The method statement steps copied onto this visit when it was created
// CMP
const JobMethodStatementsTab = ({ visitId }: JobMethodStatementsTabProps) => {
  // VARS
  const { data, isPending, isError, refetch } = useGetJobVisitDetails(visitId);
  // NOTE: the copy is already in step order
  const methodStatements = data?.data.jobVisit.methodStatements ?? [];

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

  if (methodStatements.length === 0)
    return (
      <EmptyState
        icon={ClipboardList}
        title="No method statements found"
        description="This visit has no method statement steps."
      />
    );

  return (
    <CardGrid columns={2}>
      {methodStatements.map((methodStatement) => (
        <OperativeMethodStatementCard
          key={methodStatement.methodStatementId}
          methodStatement={methodStatement}
        />
      ))}
    </CardGrid>
  );
};

export default JobMethodStatementsTab;
