// IMPORTS
import { ArrowLeft } from "lucide-react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import type { BackButtonProps } from "@/types/ui";

// Button that goes back from a detail view to the list it came from
// CMP
const BackButton = ({ onBack, label = "Back" }: BackButtonProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <AppButton
      leftIcon={<AppIcon icon={ArrowLeft} inheritColor />}
      onClick={onBack}
      className="w-fit"
    >
      {label}
    </AppButton>
  );
};

export default BackButton;
