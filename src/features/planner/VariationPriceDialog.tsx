// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { PoundSterling } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import { VARIATION_PRICE_SCHEMA } from "@/constants/jobVisit";
import {
  useCreateJobVisitVariationReport,
  useUpdateJobVisitVariationPrice,
} from "@/hooks/useJobVisitHook";
import type {
  VariationPriceDialogProps,
  VariationPriceValues,
} from "@/types/planner";
import { penceToPounds } from "@/utils/format";

// Adds or changes the price of a variation. A saved PDF shows the price, so it is made again
// NOTE: mount it only while it is open, so it starts from the saved price
// CMP
const VariationPriceDialog = ({
  visitId,
  variation,
  onClose,
}: VariationPriceDialogProps) => {
  // VARS
  const { totalPriceInPence } = variation;
  const hasPrice = typeof totalPriceInPence === "number";
  // NOTE: the server replaces a PDF only on a draft
  const replacesPdf = variation.status === "draft" && Boolean(variation.pdf);
  const title = hasPrice ? "Change price" : "Add price";
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VariationPriceValues>({
    resolver: zodResolver(VARIATION_PRICE_SCHEMA),
    defaultValues: {
      price: hasPrice ? penceToPounds(totalPriceInPence).toFixed(2) : "",
    },
  });
  const { mutate: updatePrice, isPending: isSaving } =
    useUpdateJobVisitVariationPrice();
  const { createReport, isPending: isCreatingPdf } =
    useCreateJobVisitVariationReport();
  const isPending = isSaving || isCreatingPdf;

  // FUNCTIONS
  // After a failure the dialog stays open, with the reason shown in a toast
  const handleValidSubmit = ({ price }: VariationPriceValues) => {
    const ids = { jobVisitId: visitId, variationId: variation._id };

    updatePrice(
      { ...ids, totalPriceInPence: Math.round(Number(price) * 100) },
      {
        onSuccess: async () => {
          // NOTE: the price is saved by now. Submitting again retries a PDF that failed
          if (replacesPdf && !(await createReport(ids))) return;

          onClose();
        },
      },
    );
  };

  // JSX
  return (
    <AppDialog
      open
      onClose={onClose}
      icon={PoundSterling}
      title={title}
      description="The price of the whole variation."
      // NOTE: Escape or a click outside must not hide a request in progress
      isLocked={isPending}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isPending}>
          {replacesPdf ? "Save and update PDF" : "Save price"}
        </AppButton>
      }
    >
      <p className="text-muted-foreground wrap-anywhere">
        For “{variation.title}”.
        {replacesPdf && " The saved PDF is replaced with one showing it."}
      </p>
      <FormInputField
        control={control}
        name="price"
        label="Total price in £ *"
        inputMode="decimal"
        placeholder="e.g. 1240.00"
        error={errors.price?.message}
      />
    </AppDialog>
  );
};

export default VariationPriceDialog;
