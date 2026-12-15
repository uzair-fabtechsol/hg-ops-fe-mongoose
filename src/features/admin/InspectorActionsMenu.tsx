// IMPORTS
import { ShieldOff } from "lucide-react";
import { useState } from "react";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useUpdateUserInspectorStatus } from "@/hooks/useUserHook";
import type { InspectorActionsMenuProps } from "@/types/admin";
import type { AppDropDownMenuItem } from "@/types/ui";

// Menu of one inspector's actions: take the inspector status away, after a confirmation. The user and their role stay.
// CMP
const InspectorActionsMenu = ({ user }: InspectorActionsMenuProps) => {
  // VARS
  const { _id: id, fullName } = user;
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { mutate: updateInspectorStatus, isPending } =
    useUpdateUserInspectorStatus();

  // FUNCTIONS
  const handleOpenConfirm = () => setIsConfirmOpen(true);

  const handleCloseConfirm = () => setIsConfirmOpen(false);

  const handleRemove = () => {
    updateInspectorStatus(
      { userId: id, body: { isInspector: false } },
      // After a failure the dialog stays open, so the user can try again
      { onSuccess: handleCloseConfirm },
    );
  };

  const items: AppDropDownMenuItem[] = [
    {
      label: "Remove inspector",
      icon: ShieldOff,
      variant: "destructive",
      onSelect: handleOpenConfirm,
    },
  ];

  // JSX
  return (
    <>
      <AppDropDownMenu
        items={items}
        label={`Actions for ${fullName}`}
        isLoading={isPending}
      />

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isConfirmOpen}
        onClose={handleCloseConfirm}
        variant="danger"
        title="Remove this inspector?"
        description="They can no longer sign inspections."
        message={`${fullName} will no longer be able to sign inspections. Their past inspection records are kept, and their role does not change.`}
        confirmLabel="Remove inspector"
        onConfirm={handleRemove}
        isPending={isPending}
      />
    </>
  );
};

export default InspectorActionsMenu;
