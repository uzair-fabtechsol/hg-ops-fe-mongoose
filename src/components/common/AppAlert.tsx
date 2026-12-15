// IMPORTS
import AppIcon from "@/components/common/AppIcon";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { APP_ALERT_VARIANTS } from "@/constants/ui";
import type { AppAlertProps } from "@/types/ui";

// The alert of the whole app: an icon, with a title and a description beside it
// CMP
const AppAlert = ({
  title,
  description,
  variant = "default",
  icon,
}: AppAlertProps) => {
  // VARS
  const { alertVariant, icon: variantIcon } = APP_ALERT_VARIANTS[variant];
  const Icon = icon ?? variantIcon;

  // FUNCTIONS

  // JSX
  return (
    <Alert variant={alertVariant}>
      <AppIcon icon={Icon} inheritColor />
      <AlertTitle>{title}</AlertTitle>
      {description && <AlertDescription>{description}</AlertDescription>}
    </Alert>
  );
};

export default AppAlert;
