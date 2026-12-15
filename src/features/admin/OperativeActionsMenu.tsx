// IMPORTS
import { Clock, PoundSterling } from "lucide-react";
import { useState } from "react";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import type { OperativeActionsMenuProps } from "@/types/admin";
import type { AppDropDownMenuItem } from "@/types/ui";

import UpdateHourlyRateDialog from "./UpdateHourlyRateDialog";

// Menu with what can be done for one operative: show the rate history, or update the rate
// CMP
const OperativeActionsMenu = ({
  user,
  onShowHistory,
}: OperativeActionsMenuProps) => {
  // VARS
  const [isRateDialogOpen, setIsRateDialogOpen] = useState(false);

  // FUNCTIONS
  const handleOpenRateDialog = () => setIsRateDialogOpen(true);
  const handleCloseRateDialog = () => setIsRateDialogOpen(false);

  const items: AppDropDownMenuItem[] = [
    { label: "History", icon: Clock, onSelect: onShowHistory },
    {
      label: "Update rates",
      icon: PoundSterling,
      onSelect: handleOpenRateDialog,
    },
  ];

  // JSX
  return (
    <>
      <AppDropDownMenu items={items} label={`Actions for ${user.fullName}`} />

      <UpdateHourlyRateDialog
        user={user}
        open={isRateDialogOpen}
        onClose={handleCloseRateDialog}
      />
    </>
  );
};

export default OperativeActionsMenu;
