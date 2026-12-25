// IMPORTS
import { Ban, PencilLine, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import {
  useDeleteMaterialCategory,
  useUpdateMaterialCategory,
} from "@/hooks/useMaterialCategoryHook";
import type { MaterialCategoryStatus } from "@/response-types/materialCategoryResponseType";
import type { MaterialCategoryActionsMenuProps } from "@/types/admin";
import type { AppDropDownMenuItem } from "@/types/ui";

import MaterialCategoryDialog from "./MaterialCategoryDialog";

// Menu of one material category's actions: edit, switch between active and inactive, and delete. Making it inactive and deleting are confirmed first.
// CMP
const MaterialCategoryActionsMenu = ({
  materialCategory,
}: MaterialCategoryActionsMenuProps) => {
  // VARS
  const { _id: id, title, status } = materialCategory;
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: updateCategory, isPending: isUpdatingStatus } =
    useUpdateMaterialCategory();
  const { mutate: deleteCategory, isPending: isDeleting } =
    useDeleteMaterialCategory();

  // FUNCTIONS
  const handleCloseDeactivate = () => setIsDeactivateOpen(false);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deleteCategory(id, { onSuccess: handleCloseDelete });
  };

  const changeStatus = (nextStatus: MaterialCategoryStatus) => {
    updateCategory(
      { materialCategoryId: id, body: { status: nextStatus } },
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
        <MaterialCategoryDialog
          materialCategory={materialCategory}
          onClose={() => setIsEditOpen(false)}
        />
      )}

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeactivateOpen}
        onClose={handleCloseDeactivate}
        variant="danger"
        title="Make this category inactive?"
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
        title="Delete this category?"
        description="This cannot be undone."
        message={`${title} will be permanently deleted. A category that a material or supplier uses cannot be deleted, so make it inactive instead.`}
        confirmLabel="Delete category"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default MaterialCategoryActionsMenu;
