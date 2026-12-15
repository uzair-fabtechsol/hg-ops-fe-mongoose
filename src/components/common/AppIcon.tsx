// IMPORTS
import { cn } from "@/lib/utils";
import type { AppIconProps } from "@/types/ui";

// The icon of the whole app. It is in the light primary colour unless it inherits one, or className sets one.
// CMP
const AppIcon = ({
  icon: Icon,
  inheritColor = false,
  className,
  ...props
}: AppIconProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <Icon
      {...props}
      className={cn(!inheritColor && "text-primary-light", className)}
    />
  );
};

export default AppIcon;
