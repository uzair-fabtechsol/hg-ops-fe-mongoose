// IMPORTS
import { EllipsisVertical } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import type { AppDropDownMenuProps } from "@/types/ui";

// A button that opens a list of options, for example the actions of a table row
// CMP
const AppDropDownMenu = ({
  items,
  label = "Actions",
  isLoading = false,
}: AppDropDownMenuProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <AppButton
            variant="outline"
            // The square form of the "sm" size
            size="icon-sm"
            aria-label={label}
            loading={isLoading}
          />
        }
      >
        {!isLoading && <AppIcon icon={EllipsisVertical} inheritColor />}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        {items.map((item) => (
          <DropdownMenuItem
            key={item.label}
            variant={item.variant}
            onClick={item.onSelect}
          >
            {item.icon && <AppIcon icon={item.icon} inheritColor />}
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AppDropDownMenu;
