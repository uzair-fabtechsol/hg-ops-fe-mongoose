// IMPORTS
import { Ban, Eye, PencilLine, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useDeleteSupplier, useUpdateSupplier } from "@/hooks/useSupplierHook";
import type { SupplierStatus } from "@/response-types/supplierResponseType";
import type { SupplierActionsMenuProps } from "@/types/admin";
import type { AppDropDownMenuItem } from "@/types/ui";

import SupplierDetailsDialog from "./SupplierDetailsDialog";
import SupplierDialog from "./SupplierDialog";

// Menu of one supplier's actions: view, edit, switch between active and inactive, and delete. Making it inactive and deleting are confirmed first.
// CMP
const SupplierActionsMenu = ({ supplier }: SupplierActionsMenuProps) => {
  // VARS
  const { _id: id, name, status } = supplier;
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: updateSupplier, isPending: isUpdatingStatus } =
    useUpdateSupplier();
  const { mutate: deleteSupplier, isPending: isDeleting } = useDeleteSupplier();

  // FUNCTIONS
  const handleCloseDeactivate = () => setIsDeactivateOpen(false);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deleteSupplier(id, { onSuccess: handleCloseDelete });
  };

  const changeStatus = (nextStatus: SupplierStatus) => {
    updateSupplier(
      { supplierId: id, body: { status: nextStatus } },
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
            label: "View details",
            icon: Eye,
            onSelect: () => setIsViewOpen(true),
          },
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

      {isViewOpen && (
        <SupplierDetailsDialog
          supplierId={id}
          onClose={() => setIsViewOpen(false)}
        />
      )}

      {isEditOpen && (
        <SupplierDialog
          supplier={supplier}
          onClose={() => setIsEditOpen(false)}
        />
      )}

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeactivateOpen}
        onClose={handleCloseDeactivate}
        variant="danger"
        title="Make this supplier inactive?"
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
        title="Delete this supplier?"
        description="This cannot be undone."
        message={`${name} will be permanently deleted.`}
        confirmLabel="Delete supplier"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default SupplierActionsMenu;
