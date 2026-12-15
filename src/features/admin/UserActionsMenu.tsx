// IMPORTS
import {
  PencilLine,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import { useState } from "react";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { INSPECTOR_ROLES } from "@/constants/user";
import UserEditDialog from "@/features/admin/UserEditDialog";
import {
  useDeleteUser,
  useUpdateUserAccountStatus,
  useUpdateUserInspectorStatus,
} from "@/hooks/useUserHook";
import type { UserAccountStatus } from "@/response-types/userResponseType";
import type { UserActionsMenuProps } from "@/types/admin";
import type { AppDropDownMenuItem } from "@/types/ui";

// Menu of one user's actions: edit, make them an inspector, switch the account between active and inactive, and delete. Making an inspector, making the account inactive and deleting are confirmed first.
// CMP
const UserActionsMenu = ({ user }: UserActionsMenuProps) => {
  // VARS
  const { _id: id, fullName, accountStatus, role, isInspector } = user;
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: deleteUser, isPending: isDeleting } = useDeleteUser();
  const { mutate: updateAccountStatus, isPending: isUpdatingStatus } =
    useUpdateUserAccountStatus();
  const { mutate: updateInspectorStatus, isPending: isUpdatingInspector } =
    useUpdateUserInspectorStatus();

  // FUNCTIONS
  const handleOpenDeactivate = () => setIsDeactivateOpen(true);

  const handleCloseDeactivate = () => setIsDeactivateOpen(false);

  const handleOpenInspector = () => setIsInspectorOpen(true);

  const handleCloseInspector = () => setIsInspectorOpen(false);

  const handleOpenEdit = () => setIsEditOpen(true);

  const handleCloseEdit = () => setIsEditOpen(false);

  const handleOpenDelete = () => setIsDeleteOpen(true);

  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deleteUser(id, { onSuccess: handleCloseDelete });
  };

  const changeStatus = (status: UserAccountStatus) => {
    updateAccountStatus(
      { userId: id, body: { accountStatus: status } },
      // After a failure the dialog stays open, so the user can try again
      { onSuccess: handleCloseDeactivate },
    );
  };

  const handleActivate = () => changeStatus("active");
  const handleDeactivate = () => changeStatus("inactive");

  const handleMakeInspector = () => {
    updateInspectorStatus(
      { userId: id, body: { isInspector: true } },
      { onSuccess: handleCloseInspector },
    );
  };

  const canMakeInspector = !isInspector && INSPECTOR_ROLES.includes(role);

  const inspectorItem: AppDropDownMenuItem = {
    label: "Make inspector",
    icon: ShieldCheck,
    onSelect: handleOpenInspector,
  };

  const statusItem: AppDropDownMenuItem =
    accountStatus === "active"
      ? {
          label: "Inactive",
          icon: UserX,
          variant: "destructive",
          onSelect: handleOpenDeactivate,
        }
      : { label: "Active", icon: UserCheck, onSelect: handleActivate };

  const items: AppDropDownMenuItem[] = [
    // NOTE: the wallboard has no name, email or company to change
    ...(role === "wallboard"
      ? []
      : [{ label: "Edit", icon: PencilLine, onSelect: handleOpenEdit }]),
    ...(canMakeInspector ? [inspectorItem] : []),
    statusItem,
    {
      label: "Delete",
      icon: Trash2,
      variant: "destructive",
      onSelect: handleOpenDelete,
    },
  ];

  // JSX
  return (
    <>
      <AppDropDownMenu
        items={items}
        label={`Actions for ${fullName}`}
        isLoading={isUpdatingStatus || isUpdatingInspector || isDeleting}
      />

      {isEditOpen && (
        <UserEditDialog open user={user} onClose={handleCloseEdit} />
      )}

      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        icon={Trash2}
        title="Delete this user?"
        description="This cannot be undone."
        message={`${fullName} will be permanently deleted. A user that records already use cannot be deleted, so make the account inactive instead.`}
        confirmLabel="Delete user"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeactivateOpen}
        onClose={handleCloseDeactivate}
        variant="danger"
        title="Make this user inactive?"
        description="They will no longer have access."
        message={`${fullName} will not be able to sign in, and will be signed out of any open session. You can make the account active again later.`}
        confirmLabel="Make inactive"
        onConfirm={handleDeactivate}
        isPending={isUpdatingStatus}
      />

      <ConfirmDialog
        open={isInspectorOpen}
        onClose={handleCloseInspector}
        icon={ShieldCheck}
        title="Make this user an inspector?"
        description="They will be marked as an inspector."
        message={`You are making ${fullName} an inspector. Their role does not change.`}
        confirmLabel="Make inspector"
        onConfirm={handleMakeInspector}
        isPending={isUpdatingInspector}
      />
    </>
  );
};

export default UserActionsMenu;
