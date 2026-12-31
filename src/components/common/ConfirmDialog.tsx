// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import { getConfirmSchema } from "@/constants/ui";
import type { ConfirmDialogProps, ConfirmValues } from "@/types/ui";

// Asks the user to confirm an action, optionally by typing a word
// CMP
const ConfirmDialog = ({
  open,
  title,
  description,
  message,
  children,
  errorMessage,
  confirmLabel,
  variant = "default",
  icon,
  confirmWord,
  onConfirm,
  onClose,
  isPending,
}: ConfirmDialogProps) => {
  // VARS
  const { control, handleSubmit, reset } = useForm<ConfirmValues>({
    resolver: zodResolver(getConfirmSchema(confirmWord)),
    defaultValues: { word: "" },
  });
  const typedWord = useWatch({ control, name: "word" });

  const isConfirmDisabled = !!confirmWord && typedWord !== confirmWord;

  // FUNCTIONS
  const handleClose = () => {
    reset();
    onClose();
  };

  const handleConfirm = () => {
    onConfirm();
    // A request's dialog is closed by the caller, once the request succeeds
    if (isPending === undefined) handleClose();
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      variant={variant}
      icon={icon}
      title={title}
      description={description}
      onSubmit={handleSubmit(handleConfirm)}
      footer={
        <AppButton
          type="submit"
          variant={variant === "danger" ? "destructive" : "default"}
          disabled={isConfirmDisabled}
          loading={isPending}
        >
          {confirmLabel}
        </AppButton>
      }
    >
      {message && <p className="text-muted-foreground">{message}</p>}

      {children}

      {errorMessage && <AppAlert variant="danger" title={errorMessage} />}

      {confirmWord && (
        <FormInputField
          control={control}
          name="word"
          label={`Type ${confirmWord} to confirm`}
          placeholder={confirmWord}
        />
      )}
    </AppDialog>
  );
};

export default ConfirmDialog;
