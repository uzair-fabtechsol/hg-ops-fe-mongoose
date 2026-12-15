// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { PencilLine } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import {
  GANG_CREATION_STATUS_OPTIONS,
  GANG_UPDATE_SCHEMA,
} from "@/constants/gang";
import { useUpdateGang } from "@/hooks/gangHooks";
import type { GangUpdateDialogProps, GangUpdateValues } from "@/types/admin";

// Form to change the code and status of one gang
// CMP
const GangUpdateDialog = ({ gang, open, onClose }: GangUpdateDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GangUpdateValues>({
    resolver: zodResolver(GANG_UPDATE_SCHEMA),
    // NOTE: "values", so the form follows the saved gang when it is loaded again
    values: { gangCode: gang.gangCode, status: gang.status },
  });

  const { mutate: updateGang, isPending } = useUpdateGang();

  // FUNCTIONS
  const handleClose = () => {
    reset();
    onClose();
  };

  const handleValidSubmit = (body: GangUpdateValues) => {
    updateGang(
      { gangId: gang._id, body },
      // After a failure the dialog stays open, so the user can try again
      { onSuccess: handleClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={PencilLine}
      title="Edit code and status"
      description={`Gang ${gang.gangCode}`}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isPending}>
          Save changes
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="gangCode"
        label="Gang code"
        placeholder="e.g. R-01"
        error={errors.gangCode?.message}
      />

      <FormSelectField
        control={control}
        name="status"
        label="Status"
        options={GANG_CREATION_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default GangUpdateDialog;
