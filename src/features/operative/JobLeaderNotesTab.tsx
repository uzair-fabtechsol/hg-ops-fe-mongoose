// IMPORTS
import { CloudOff, NotebookPen, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import CardGrid from "@/components/common/CardGrid";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  useCreateJobVisitLeaderNote,
  useDeleteJobVisitLeaderNote,
  useGetJobVisitDetails,
  useUpdateJobVisitLeaderNote,
  useUploadJobVisitLeaderNoteImages,
} from "@/hooks/useJobVisitHook";
import type { JobVisitLeaderNote } from "@/response-types/jobVisitResponseType";
import type {
  JobLeaderNotesTabProps,
  LeaderNoteValues,
} from "@/types/operative";
import { canShowAddVisitRams, getVisitWorkStep } from "@/utils/visitTimer";

import LeaderNoteCard from "./LeaderNoteCard";
import LeaderNoteDialog from "./LeaderNoteDialog";

// The notes the gang leader wrote on this visit. Everyone on the gang reads them, only the leader adds, changes or deletes them.
// CMP
const JobLeaderNotesTab = ({ visitId }: JobLeaderNotesTabProps) => {
  // VARS
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editing, setEditing] = useState<JobVisitLeaderNote | null>(null);
  const [deleting, setDeleting] = useState<JobVisitLeaderNote | null>(null);
  const me = useGetMe().data?.data;
  const { data, isPending, isError, refetch } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;
  const { mutate: addNote, isPending: isAdding } =
    useCreateJobVisitLeaderNote();
  const { mutate: editNote, isPending: isEditing } =
    useUpdateJobVisitLeaderNote();
  const { mutate: deleteNote, isPending: isDeleting } =
    useDeleteJobVisitLeaderNote();
  const { mutate: uploadImages, isPending: isUploading } =
    useUploadJobVisitLeaderNoteImages();
  const leaderNotes = visit?.leaderNotes ?? [];

  // NOTE: what still has to be done before the server accepts this work
  const missingStep = getVisitWorkStep(visit, "work");
  // NOTE: the server accepts a note change only from the leader, on a planned visit whose timer is started and not stopped
  const canShowAdd = canShowAddVisitRams(visit, me?.isGangLeader ?? false);
  const canAdd = missingStep === null;
  const canManage = canShowAdd && canAdd;

  // FUNCTIONS
  const handleCloseDialog = () => {
    setIsAddOpen(false);
    setEditing(null);
  };

  const handleSubmit = ({
    title,
    description,
    keptImages,
    images,
  }: LeaderNoteValues) => {
    const saveNote = (newKeys: string[]) => {
      // After a failure the dialog stays open, so the leader can try again
      const options = { onSuccess: handleCloseDialog };

      if (editing) {
        editNote(
          {
            jobVisitId: visitId,
            leaderNoteId: editing._id,
            title,
            description,
            // The complete list: the saved images to keep (URLs as received) and the new uploads (keys)
            images: [...keptImages, ...newKeys],
          },
          options,
        );
        return;
      }

      addNote(
        {
          jobVisitId: visitId,
          title,
          description,
          // The images are optional, so an empty list is not sent
          ...(newKeys.length > 0 && { images: newKeys }),
        },
        options,
      );
    };

    if (images.length === 0) {
      saveNote([]);
      return;
    }

    // The note takes the keys of the uploaded images, never the files
    uploadImages({ jobVisitId: visitId, images }, { onSuccess: saveNote });
  };

  const handleDelete = () => {
    if (!deleting) return;

    deleteNote(
      { jobVisitId: visitId, leaderNoteId: deleting._id },
      { onSuccess: () => setDeleting(null) },
    );
  };

  // JSX
  if (isPending) return <AppLoader />;

  if (isError)
    return (
      <EmptyState
        icon={CloudOff}
        title="The leader notes could not be loaded"
        description="Check your connection and try again."
        action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
      />
    );

  return (
    <>
      {canShowAdd && (
        <div className="flex items-center justify-start gap-3">
          <AppButton
            disabled={!canAdd}
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={() => setIsAddOpen(true)}
          >
            Add Leader Note
          </AppButton>
          {missingStep && (
            <p className="text-muted-foreground">{missingStep} first.</p>
          )}
        </div>
      )}

      {leaderNotes.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title="No leader notes yet"
          description="The gang leader has not written a note on this visit."
        />
      ) : (
        <CardGrid columns={2}>
          {leaderNotes.map((leaderNote) => (
            <LeaderNoteCard
              key={leaderNote._id}
              leaderNote={leaderNote}
              onEdit={canManage ? setEditing : undefined}
              onDelete={canManage ? setDeleting : undefined}
            />
          ))}
        </CardGrid>
      )}

      <LeaderNoteDialog
        open={isAddOpen || editing !== null}
        note={editing ?? undefined}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
        isPending={isUploading || isAdding || isEditing}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete leader note"
        description="This note is removed from this visit."
        message="The note and its images are deleted for good. They cannot be recovered."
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

export default JobLeaderNotesTab;
