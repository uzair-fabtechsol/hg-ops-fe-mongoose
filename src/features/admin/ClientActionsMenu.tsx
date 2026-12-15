// IMPORTS
import { Ban, PencilLine, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ClientFormDialog from "@/features/admin/ClientFormDialog";
import { useDeleteClient, useUpdateClientStatus } from "@/hooks/clientHooks";
import type { ClientStatus } from "@/response-types/clientResponseType";
import type { ClientActionsMenuProps } from "@/types/admin";
import type { AppDropDownMenuItem } from "@/types/ui";

// Menu of one client's actions: edit, switch between active and inactive, and delete. Making a client inactive or deleting is confirmed first.
// CMP
const ClientActionsMenu = ({ client }: ClientActionsMenuProps) => {
  // VARS
  const { _id: id, fullName, status } = client;
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: updateClientStatus, isPending: isUpdatingStatus } =
    useUpdateClientStatus();
  const { mutate: deleteClient, isPending: isDeleting } = useDeleteClient();

  // FUNCTIONS
  const handleOpenEdit = () => setIsEditOpen(true);

  const handleCloseEdit = () => setIsEditOpen(false);

  const handleOpenDeactivate = () => setIsDeactivateOpen(true);

  const handleCloseDeactivate = () => setIsDeactivateOpen(false);

  const handleOpenDelete = () => setIsDeleteOpen(true);

  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deleteClient(id, { onSuccess: handleCloseDelete });
  };

  const changeStatus = (nextStatus: ClientStatus) => {
    updateClientStatus(
      { clientId: id, body: { status: nextStatus } },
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
        label={`Actions for ${fullName}`}
        isLoading={isUpdatingStatus || isDeleting}
      />

      {/* Mounted only while open, so it always starts from the client's current details */}
      {isEditOpen && (
        <ClientFormDialog open client={client} onClose={handleCloseEdit} />
      )}

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeactivateOpen}
        onClose={handleCloseDeactivate}
        variant="danger"
        title="Make this client inactive?"
        description="You can make them active again later."
        message={`${fullName} will be marked as inactive.`}
        confirmLabel="Make inactive"
        onConfirm={handleDeactivate}
        isPending={isUpdatingStatus}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        icon={Trash2}
        title="Delete this client?"
        description="This cannot be undone."
        message={`${fullName} will be permanently deleted. A client with contracts cannot be deleted, so make them inactive instead.`}
        confirmLabel="Delete client"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default ClientActionsMenu;
