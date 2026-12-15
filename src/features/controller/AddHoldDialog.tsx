// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { CirclePause, Plus } from "lucide-react";
import { useForm } from "react-hook-form";

import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import { Button } from "@/components/ui/button";
import { HOLD_SCHEMA } from "@/constants/hold";
import { HOLD_TYPE_OPTIONS } from "@/dummy-data/controller/holds";
import type { HoldValues } from "@/types/controller";

// TYPES
type AddHoldDialogProps = {
  isOpen: boolean;
  // Scaffolds that do not have a hold yet
  scaffoldOptions: { value: string; label: string }[];
  onClose: () => void;
  onSubmit: (values: HoldValues) => void;
};

// CMP CMP CMP
const AddHoldDialog = ({
  isOpen,
  scaffoldOptions,
  onClose,
  onSubmit,
}: AddHoldDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<HoldValues>({
    resolver: zodResolver(HOLD_SCHEMA),
    values: {
      scaffold: scaffoldOptions[0]?.value ?? "",
      type: HOLD_TYPE_OPTIONS[0].value,
      reason: "",
      until: "",
    },
  });

  // FUNCTIONS
  const handleClose = () => {
    reset();
    onClose();
  };

  const handleValidSubmit = (values: HoldValues) => {
    onSubmit(values);
    handleClose();
  };

  // JSX JSX JSX
  return (
    <AppDialog
      open={isOpen}
      onClose={handleClose}
      icon={CirclePause}
      title="Add hold"
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <Button type="submit" leftIcon={<Plus />}>
          Save hold
        </Button>
      }
    >
      <FormSelectField
        control={control}
        name="scaffold"
        label="Scaffold *"
        options={scaffoldOptions}
        error={errors.scaffold?.message}
      />

      <FormSelectField
        control={control}
        name="type"
        label="Type *"
        options={HOLD_TYPE_OPTIONS}
        error={errors.type?.message}
      />

      <FormInputField
        control={control}
        name="reason"
        label="Reason *"
        placeholder="Why must it stay up"
        error={errors.reason?.message}
      />

      <FormInputField
        control={control}
        name="until"
        label="Hold until / review date *"
        type="date"
        error={errors.until?.message}
      />
    </AppDialog>
  );
};

export default AddHoldDialog;
