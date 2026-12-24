// IMPORTS
import { Eye, PencilLine, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ContractDialog from "@/features/admin/ContractDialog";
import { useDeleteContract } from "@/hooks/useContractHook";
import type { ContractActionsMenuProps } from "@/types/admin";

// Menu of one contract's actions: view, edit and delete. Deleting is confirmed first.
// CMP
const ContractActionsMenu = ({ contract }: ContractActionsMenuProps) => {
  // VARS
  const { _id: id, code, title } = contract;
  const navigate = useNavigate();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: deleteContract, isPending: isDeleting } = useDeleteContract();

  // FUNCTIONS
  const handleView = () => navigate(`/admin/contracts/${id}`);
  const handleOpenEdit = () => setIsEditOpen(true);
  const handleCloseEdit = () => setIsEditOpen(false);
  const handleOpenDelete = () => setIsDeleteOpen(true);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deleteContract(id, { onSuccess: handleCloseDelete });
  };

  // JSX
  return (
    <>
      <AppDropDownMenu
        items={[
          { label: "View", icon: Eye, onSelect: handleView },
          { label: "Edit", icon: PencilLine, onSelect: handleOpenEdit },
          {
            label: "Delete",
            icon: Trash2,
            variant: "destructive",
            onSelect: handleOpenDelete,
          },
        ]}
        label={`Actions for ${title}`}
        isLoading={isDeleting}
      />

      {isEditOpen && (
        <ContractDialog open contract={contract} onClose={handleCloseEdit} />
      )}

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        icon={Trash2}
        title="Delete this contract?"
        description="This cannot be undone."
        message={`${title} (${code}) and its SOR line copies will be permanently deleted. A contract used by jobs cannot be deleted, so make it inactive instead.`}
        confirmLabel="Delete contract"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default ContractActionsMenu;
