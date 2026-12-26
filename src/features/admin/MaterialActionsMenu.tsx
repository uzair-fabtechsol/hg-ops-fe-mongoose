// IMPORTS
import { Ban, PencilLine, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useDeleteMaterial, useUpdateMaterial } from "@/hooks/useMaterialHook";
import type { MaterialStatus } from "@/response-types/materialResponseType";
import type { MaterialActionsMenuProps } from "@/types/admin";
import type { AppDropDownMenuItem } from "@/types/ui";

import MaterialDialog from "./MaterialDialog";

// Menu of one material's actions: edit, switch between active and inactive, and delete. Making it inactive and deleting are confirmed first.
// CMP
const MaterialActionsMenu = ({ material }: MaterialActionsMenuProps) => {
  // VARS
  const { _id: id, title, status } = material;
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: updateMaterial, isPending: isUpdatingStatus } =
    useUpdateMaterial();
  const { mutate: deleteMaterial, isPending: isDeleting } = useDeleteMaterial();

  // FUNCTIONS
  const handleCloseDeactivate = () => setIsDeactivateOpen(false);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deleteMaterial(id, { onSuccess: handleCloseDelete });
  };

  const changeStatus = (nextStatus: MaterialStatus) => {
    updateMaterial(
      { materialId: id, body: { status: nextStatus } },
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
        label={`Actions for ${title}`}
        isLoading={isUpdatingStatus || isDeleting}
      />

      {isEditOpen && (
        <MaterialDialog
          material={material}
          onClose={() => setIsEditOpen(false)}
        />
      )}

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeactivateOpen}
        onClose={handleCloseDeactivate}
        variant="danger"
        title="Make this material inactive?"
        description="You can make it active again later."
        message={`${title} will be marked as inactive.`}
        confirmLabel="Make inactive"
        onConfirm={() => changeStatus("inactive")}
        isPending={isUpdatingStatus}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        icon={Trash2}
        title="Delete this material?"
        description="This cannot be undone."
        message={`${title} will be permanently deleted. A material with van stock history cannot be deleted, so make it inactive instead.`}
        confirmLabel="Delete material"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default MaterialActionsMenu;
