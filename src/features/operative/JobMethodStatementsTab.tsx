// IMPORTS
import { ClipboardList, CloudOff, Plus } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import EmptyState from "@/components/common/EmptyState";
import CardGrid from "@/components/common/CardGrid";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  useCreateJobVisitCustomMethodStatement,
  useGetJobVisitDetails,
} from "@/hooks/useJobVisitHook";
import type {
  CustomMethodStatementValues,
  JobMethodStatementsTabProps,
} from "@/types/operative";
import { canShowAddVisitRams, isVisitTimerActive } from "@/utils/visitTimer";

import AddMethodStatementDialog from "./AddMethodStatementDialog";
import OperativeMethodStatementCard from "./OperativeMethodStatementCard";

// The method statement steps copied onto this visit when it was created
// CMP
const JobMethodStatementsTab = ({ visitId }: JobMethodStatementsTabProps) => {
  // VARS
  const [isAddOpen, setIsAddOpen] = useState(false);
  const me = useGetMe().data?.data;
  const { data, isPending, isError, refetch } = useGetJobVisitDetails(visitId);
  const { mutate: addMethodStatement, isPending: isAdding } =
    useCreateJobVisitCustomMethodStatement();
  // NOTE: the copy is already in step order
  const methodStatements = data?.data.jobVisit.methodStatements ?? [];

  const visit = data?.data.jobVisit;
  const canShowAdd = canShowAddVisitRams(visit, me?.isGangLeader ?? false);
  const canAdd = visit !== undefined && isVisitTimerActive(visit);

  // FUNCTIONS
  const handleAdd = (values: CustomMethodStatementValues) => {
    addMethodStatement(
      {
        jobVisitId: visitId,
        title: values.title,
        // The description is optional, so an empty one is not sent
        ...(values.description && { description: values.description }),
      },
      // After a failure the dialog stays open, so the leader can try again
      { onSuccess: () => setIsAddOpen(false) },
    );
  };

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

  return (
    <>
      {canShowAdd && (
        <div className="flex justify-end items-center gap-3">
          <AppButton
            disabled={!canAdd}
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={() => setIsAddOpen(true)}
          >
            Add Method Statement
          </AppButton>
          {!canAdd && (
            <p className="text-muted-foreground">Start the timer to add.</p>
          )}
        </div>
      )}

      {methodStatements.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No method statements found"
          description="This visit has no method statement steps."
        />
      ) : (
        <CardGrid columns={2}>
          {methodStatements.map((methodStatement) => (
            <OperativeMethodStatementCard
              key={methodStatement.methodStatementId}
              methodStatement={methodStatement}
            />
          ))}
        </CardGrid>
      )}

      <AddMethodStatementDialog
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAdd}
        isPending={isAdding}
      />
    </>
  );
};

export default JobMethodStatementsTab;
