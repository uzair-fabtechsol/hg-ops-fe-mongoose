// IMPORTS
import { Info } from "lucide-react";
import { useContext, useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import type { RecordDetailsButtonProps } from "@/types/planner";
import { RecordViewContext } from "@/utils/recordViewContext";

// Small button that opens the details of one chosen record
// NOTE: the dialog is mounted only while open, so the record is fetched on the click
// CMP
const RecordDetailsButton = ({
  label,
  isDisabled,
  renderDialog,
}: RecordDetailsButtonProps) => {
  // VARS
  const [isOpen, setIsOpen] = useState(false);
  const showInPlace = useContext(RecordViewContext);

  // FUNCTIONS
  const handleClick = () => {
    if (!showInPlace) {
      setIsOpen(true);
      return;
    }

    showInPlace(() => renderDialog(() => showInPlace()));
  };

  // JSX
  return (
    <>
      <AppButton
        type="button"
        variant="outline"
        size="icon"
        aria-label={`View ${label} details`}
        title={`View ${label} details`}
        disabled={isDisabled}
        onClick={handleClick}
      >
        <AppIcon icon={Info} inheritColor />
      </AppButton>

      {isOpen && renderDialog(() => setIsOpen(false))}
    </>
  );
};

export default RecordDetailsButton;
