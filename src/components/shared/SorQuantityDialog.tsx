// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ListPlus } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import { Button } from "@/components/ui/button";
import { QUANTITY_SCHEMA } from "@/constants/operativeJob";
import type { QuantityValues } from "@/types/operative";

// TYPES
type SorQuantityDialogProps = {
  open: boolean;
  title: string;
  description: string;
  // Longer text shown above the field, for example the wording of the code
  details?: string;
  label: string;
  // The quantity shown when the dialog opens
  initialQuantity: string;
  submitLabel: string;
  // Shows an extra button that saves this quantity straight away, for example the full required amount
  shortcut?: { label: string; quantity: number };
  // Extra text under the field
  hint?: string;
  onClose: () => void;
  onSubmit: (quantity: number) => void;
};

// Dialog that asks for one quantity, used to record work done and to add an extra code
// CMP CMP CMP
const SorQuantityDialog = ({
  open,
  title,
  description,
  details,
  label,
  initialQuantity,
  submitLabel,
  shortcut,
  hint,
  onClose,
  onSubmit,
}: SorQuantityDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<QuantityValues>({
    resolver: zodResolver(QUANTITY_SCHEMA),
    defaultValues: { quantity: initialQuantity },
  });

  // Every time the dialog opens it starts from the quantity of that code
  useEffect(() => {
    if (open) reset({ quantity: initialQuantity });
  }, [open, initialQuantity, reset]);

  // FUNCTIONS
  const handleValidSubmit = ({ quantity }: QuantityValues) => {
    onSubmit(Number(quantity));
    onClose();
  };

  const handleShortcut = () => {
    if (!shortcut) return;

    onSubmit(shortcut.quantity);
    onClose();
  };

  // JSX JSX JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={ListPlus}
      title={title}
      description={description}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <>
          {shortcut && (
            <Button type="button" variant="outline" onClick={handleShortcut}>
              {shortcut.label}
            </Button>
          )}
          <Button type="submit">{submitLabel}</Button>
        </>
      }
    >
      {details && <p className="text-muted-foreground">{details}</p>}

      <FormInputField
        control={control}
        name="quantity"
        label={label}
        type="number"
        inputMode="decimal"
        step="any"
        error={errors.quantity?.message}
      />

      {hint && <p className="text-muted-foreground">{hint}</p>}
    </AppDialog>
  );
};

export default SorQuantityDialog;
