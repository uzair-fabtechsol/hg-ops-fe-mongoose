// IMPORTS
import { ClipboardList, CloudOff, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import AppLoader from "@/components/common/AppLoader";
import EmptyState from "@/components/common/EmptyState";
import CardGrid from "@/components/common/CardGrid";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  useCreateJobVisitCustomMethodStatement,
  useDeleteJobVisitCustomMethodStatement,
  useGetJobVisitDetails,
  useUpdateJobVisitCustomMethodStatement,
} from "@/hooks/useJobVisitHook";
import type { JobVisitMethodStatement } from "@/response-types/jobVisitResponseType";
import type {
  CustomMethodStatementValues,
  JobMethodStatementsTabProps,
} from "@/types/operative";
import { canShowAddVisitRams, getVisitWorkStep } from "@/utils/visitTimer";

import CustomMethodStatementDialog from "./CustomMethodStatementDialog";
import OperativeMethodStatementCard from "./OperativeMethodStatementCard";

// The method statement steps copied onto this visit when it was created
// CMP
const JobMethodStatementsTab = ({ visitId }: JobMethodStatementsTabProps) => {
  // VARS
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editing, setEditing] = useState<JobVisitMethodStatement | null>(null);
  const [deleting, setDeleting] = useState<JobVisitMethodStatement | null>(
    null,
  );
  const me = useGetMe().data?.data;
  const { data, isPending, isError, refetch } = useGetJobVisitDetails(visitId);
  const { mutate: addMethodStatement, isPending: isAdding } =
    useCreateJobVisitCustomMethodStatement();
  const { mutate: editMethodStatement, isPending: isEditing } =
    useUpdateJobVisitCustomMethodStatement();
  const { mutate: deleteMethodStatement, isPending: isDeleting } =
    useDeleteJobVisitCustomMethodStatement();
  // NOTE: the copy is already in step order
  const methodStatements = data?.data.jobVisit.methodStatements ?? [];

  const visit = data?.data.jobVisit;
  // NOTE: what still has to be done before the server accepts this work
  const missingStep = getVisitWorkStep(visit, "rams");
  const canShowAdd = canShowAddVisitRams(visit, me?.isGangLeader ?? false);
  const canAdd = missingStep === null;
  const canManage = canShowAdd && canAdd;

  // FUNCTIONS
  const handleCloseCustom = () => {
    setIsAddOpen(false);
    setEditing(null);
  };

  const handleAdd = (values: CustomMethodStatementValues) => {
    if (editing) {
      editMethodStatement(
        {
          jobVisitId: visitId,
          methodStatementId: editing.methodStatementId,
          title: values.title,
          // An empty description clears it
          description: values.description || null,
        },
        { onSuccess: handleCloseCustom },
      );
      return;
    }

    addMethodStatement(
      {
        jobVisitId: visitId,
        title: values.title,
        // The description is optional, so an empty one is not sent
        ...(values.description && { description: values.description }),
      },
      // After a failure the dialog stays open, so the leader can try again
      { onSuccess: handleCloseCustom },
    );
  };

  const handleDelete = () => {
    if (!deleting) return;

    deleteMethodStatement(
      { jobVisitId: visitId, methodStatementId: deleting.methodStatementId },
      { onSuccess: () => setDeleting(null) },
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
          {missingStep && (
            <p className="text-muted-foreground">{missingStep} first.</p>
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
              // NOTE: only a step the leader added can be changed
              onEdit={
                canManage && methodStatement.isCustom ? setEditing : undefined
              }
              onDelete={
                canManage && methodStatement.isCustom ? setDeleting : undefined
              }
            />
          ))}
        </CardGrid>
      )}

      <CustomMethodStatementDialog
        open={isAddOpen || editing !== null}
        initialValues={
          editing
            ? {
                title: editing.title,
                description: editing.description ?? "",
              }
            : undefined
        }
        onClose={handleCloseCustom}
        onSubmit={handleAdd}
        isPending={isAdding || isEditing}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete method statement"
        description="This step is removed from this visit."
        message="The step is deleted for good. It cannot be recovered."
        confirmLabel="Delete"
        variant="danger"
        icon={Trash2}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
        isPending={isDeleting}
      />
    </>
  );
};

export default JobMethodStatementsTab;
