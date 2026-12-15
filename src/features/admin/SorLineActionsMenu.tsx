// IMPORTS
import { Ban, PencilLine, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import SorLineDialog from "@/features/admin/SorLineDialog";
import { useDeleteSorLine, useUpdateSorLine } from "@/hooks/useSorLineHook";
import type { SorLineStatus } from "@/response-types/sorLineResponseType";
import type { SorLineActionsMenuProps } from "@/types/admin";
import type { AppDropDownMenuItem } from "@/types/ui";

// Menu of one SOR line's actions: edit, switch between active and inactive, and delete. Making it inactive and deleting are confirmed first.
// CMP
const SorLineActionsMenu = ({ sorLine }: SorLineActionsMenuProps) => {
  // VARS
  const { _id: id, code, status } = sorLine;
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: updateSorLine, isPending: isUpdatingStatus } =
    useUpdateSorLine();
  const { mutate: deleteSorLine, isPending: isDeleting } = useDeleteSorLine();

  // FUNCTIONS
  const handleOpenEdit = () => setIsEditOpen(true);
  const handleCloseEdit = () => setIsEditOpen(false);
  const handleOpenDeactivate = () => setIsDeactivateOpen(true);
  const handleCloseDeactivate = () => setIsDeactivateOpen(false);
  const handleOpenDelete = () => setIsDeleteOpen(true);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deleteSorLine(id, { onSuccess: handleCloseDelete });
  };

  const changeStatus = (nextStatus: SorLineStatus) => {
    updateSorLine(
      { sorLineId: id, body: { status: nextStatus } },
      // After a failure the dialog stays open, so the user can try again
      { onSuccess: handleCloseDeactivate },
    );
  };

  const handleActivate = () => changeStatus("active");
  const handleDeactivate = () => changeStatus("inactive");

  const statusItem: AppDropDownMenuItem =
    status === "active"
      ? {
          label: "Make inactive",
          icon: Ban,
          variant: "destructive",
          onSelect: handleOpenDeactivate,
        }
      : { label: "Make active", icon: RotateCcw, onSelect: handleActivate };

  // JSX
  return (
    <>
      <AppDropDownMenu
        items={[
          { label: "Edit", icon: PencilLine, onSelect: handleOpenEdit },
          statusItem,
          {
            label: "Delete",
            icon: Trash2,
            variant: "destructive",
            onSelect: handleOpenDelete,
          },
        ]}
        label={`Actions for ${code}`}
        isLoading={isUpdatingStatus || isDeleting}
      />

      {isEditOpen && (
        <SorLineDialog open sorLine={sorLine} onClose={handleCloseEdit} />
      )}

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeactivateOpen}
        onClose={handleCloseDeactivate}
        variant="danger"
        title="Make this SOR line inactive?"
        description="You can make it active again later."
        message={`${code} will be marked as inactive.`}
        confirmLabel="Make inactive"
        onConfirm={handleDeactivate}
        isPending={isUpdatingStatus}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        icon={Trash2}
        title="Delete this SOR line?"
        description="This cannot be undone."
        message={`${code} will be permanently deleted. A SOR line that has selected SOR lines cannot be deleted, so make it inactive instead.`}
        confirmLabel="Delete SOR line"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default SorLineActionsMenu;
