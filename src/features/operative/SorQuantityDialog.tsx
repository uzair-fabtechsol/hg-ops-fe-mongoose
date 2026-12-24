// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { PencilLine } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import { QUANTITY_SCHEMA } from "@/constants/operativeJob";
import { useUpdateJobVisitSorLine } from "@/hooks/useJobVisitHook";
import type { QuantityValues, SorQuantityDialogProps } from "@/types/operative";

// Records the quantity done of one SOR line. It replaces the saved quantity.
// NOTE: mount it only while it is open, so it always starts from the line's saved quantity
// CMP
const SorQuantityDialog = ({
  visitId,
  line,
  onClose,
}: SorQuantityDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<QuantityValues>({
    resolver: zodResolver(QUANTITY_SCHEMA),
    defaultValues: { quantity: String(line.quantity) },
  });
  const { mutate: recordQuantity, isPending } = useUpdateJobVisitSorLine();

  // FUNCTIONS
  // After a failure the dialog stays open, so the leader can try again
  const handleValidSubmit = ({ quantity }: QuantityValues) =>
    recordQuantity(
      {
        jobVisitId: visitId,
        // NOTE: an extra line has no contract line, so it goes by its SOR line id
        lineId: line.contractSorLineId ?? line.sorLineId,
        quantity: Number(quantity),
      },
      { onSuccess: onClose },
    );

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={PencilLine}
      title={`Record ${line.code}`}
      description="Enter the quantity done."
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isPending}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isPending}>
          Save
        </AppButton>
      }
    >
      <p className="text-muted-foreground">{line.description}</p>

      <FormInputField
        control={control}
        name="quantity"
        label={`Quantity done (${line.unit})`}
        type="number"
        inputMode="decimal"
        step="any"
        error={errors.quantity?.message}
      />
    </AppDialog>
  );
};

export default SorQuantityDialog;
