// IMPORTS
import { Ban, PencilLine, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useDeleteVan, useUpdateVan } from "@/hooks/useVanHook";
import type { VanStatus } from "@/response-types/vanResponseType";
import type { VanActionsMenuProps } from "@/types/admin";
import type { AppDropDownMenuItem } from "@/types/ui";

import VanDialog from "./VanDialog";

// Menu of one van's actions: edit, switch between active and inactive, and delete. Making it inactive and deleting are confirmed first.
// CMP
const VanActionsMenu = ({ van }: VanActionsMenuProps) => {
  // VARS
  const { _id: id, name, status } = van;
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: updateVan, isPending: isUpdatingStatus } = useUpdateVan();
  const { mutate: deleteVan, isPending: isDeleting } = useDeleteVan();

  // FUNCTIONS
  const handleCloseDeactivate = () => setIsDeactivateOpen(false);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deleteVan(id, { onSuccess: handleCloseDelete });
  };

  const changeStatus = (nextStatus: VanStatus) => {
    updateVan(
      { vanId: id, body: { status: nextStatus } },
      // After a failure the dialog stays open, so the user can try again
      { onSuccess: handleCloseDeactivate },
    );
  };

  const statusItem: AppDropDownMenuItem =
    status === "active"
      ? {
          label: "Make inactive",
          icon: Ban,
          variant: "destructive",
          onSelect: () => setIsDeactivateOpen(true),
        }
      : {
          label: "Make active",
          icon: RotateCcw,
          onSelect: () => changeStatus("active"),
        };

  // JSX
  return (
    <>
      <AppDropDownMenu
        items={[
          {
            label: "Edit",
            icon: PencilLine,
            onSelect: () => setIsEditOpen(true),
          },
          statusItem,
          {
            label: "Delete",
            icon: Trash2,
            variant: "destructive",
            onSelect: () => setIsDeleteOpen(true),
          },
        ]}
        label={`Actions for ${name}`}
        isLoading={isUpdatingStatus || isDeleting}
      />

      {isEditOpen && (
        <VanDialog van={van} onClose={() => setIsEditOpen(false)} />
      )}

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeactivateOpen}
        onClose={handleCloseDeactivate}
        variant="danger"
        title="Make this van inactive?"
        description="You can make it active again later."
        message={`${name} will be marked as inactive.`}
        confirmLabel="Make inactive"
        onConfirm={() => changeStatus("inactive")}
        isPending={isUpdatingStatus}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        icon={Trash2}
        title="Delete this van?"
        description="This cannot be undone."
        message={`${name} will be permanently deleted. A van with stock history cannot be deleted, so make it inactive instead.`}
        confirmLabel="Delete van"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default VanActionsMenu;
