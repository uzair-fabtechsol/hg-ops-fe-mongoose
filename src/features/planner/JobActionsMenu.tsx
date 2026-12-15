// IMPORTS
import { Eye, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useDeleteJob } from "@/hooks/useJobHook";
import type { JobActionsMenuProps } from "@/types/planner";

// Menu of one job's actions: view and delete. Deleting is confirmed first.
// CMP
const JobActionsMenu = ({ job }: JobActionsMenuProps) => {
  // VARS
  const { _id: id, address, connectReference } = job;
  const name = connectReference ?? address;
  const navigate = useNavigate();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: deleteJob, isPending: isDeleting } = useDeleteJob();

  // FUNCTIONS
  const handleView = () => navigate(`/planner/jobs/${id}`);
  const handleOpenDelete = () => setIsDeleteOpen(true);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deleteJob(id, { onSuccess: handleCloseDelete });
  };

  // JSX
  return (
    <>
      <AppDropDownMenu
        items={[
          { label: "View", icon: Eye, onSelect: handleView },
          {
            label: "Delete",
            icon: Trash2,
            variant: "destructive",
            onSelect: handleOpenDelete,
          },
        ]}
        label={`Actions for ${name}`}
        isLoading={isDeleting}
      />

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        icon={Trash2}
        title="Delete this job?"
        description="This cannot be undone."
        message={`The job ${name} will be permanently deleted. A job with visits cannot be deleted.`}
        confirmLabel="Delete job"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default JobActionsMenu;
