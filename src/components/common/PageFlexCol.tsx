// IMPORTS
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import type { PageFlexColProps } from "@/types/ui";

// Vertical stack that gives every section of a page the same spacing
// CMP
const PageFlexCol = ({ children, backButton = false }: PageFlexColProps) => {
  // VARS
  const navigate = useNavigate();

  // FUNCTIONS
  const handleBack = () => {
    navigate(-1);
  };

  // JSX
  return (
    <div className="flex flex-col gap-4">
      {backButton && (
        <AppButton
          variant="ghost"
          size="sm"
          leftIcon={<AppIcon icon={ArrowLeft} inheritColor />}
          onClick={handleBack}
          className="w-fit p-0 hover:bg-transparent dark:hover:bg-transparent"
        >
          Back
        </AppButton>
      )}

      <div className="flex flex-col gap-8">{children}</div>
    </div>
  );
};

export default PageFlexCol;
