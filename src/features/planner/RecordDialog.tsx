// IMPORTS
import { useContext } from "react";

import AppAlert from "@/components/common/AppAlert";
import AppDialog from "@/components/common/AppDialog";
import AppLoader from "@/components/common/AppLoader";
import BackButton from "@/components/common/BackButton";
import FormSection from "@/components/common/FormSection";
import KeyValueBoxes from "@/components/common/KeyValueBoxes";
import type { RecordDialogProps } from "@/types/planner";
import { RecordViewContext } from "@/utils/recordViewContext";

// Everything about one record of the job form, in its own dialog or inside the dialog that asked for it
// CMP
const RecordDialog = ({
  label,
  record,
  isLoading,
  onClose,
}: RecordDialogProps) => {
  // VARS
  const isInPlace = useContext(RecordViewContext) !== null;
  const content = record ? (
    record.sections.map(({ heading, items }, index) => (
      // NOTE: shrink-0, or the scrolling dialog squeezes the sections
      <div key={index} className="shrink-0">
        <FormSection number={index + 1} title={heading}>
          <KeyValueBoxes items={items} />
        </FormSection>
      </div>
    ))
  ) : (
    <AppAlert
      variant="danger"
      title={`The ${label.toLowerCase()} could not be loaded`}
    />
  );

  // FUNCTIONS

  // JSX
  if (isInPlace) {
    return (
      <>
        <BackButton onBack={onClose} />
        <h3 className="text-base font-semibold">
          {record?.title ?? `${label} details`}
        </h3>
        {isLoading ? <AppLoader /> : content}
      </>
    );
  }

  return (
    <AppDialog
      open
      onClose={onClose}
      variant="info"
      size="lg"
      title={record?.title ?? `${label} details`}
      description={`The chosen ${label.toLowerCase()}.`}
      isLoading={isLoading}
    >
      {content}
    </AppDialog>
  );
};

export default RecordDialog;
