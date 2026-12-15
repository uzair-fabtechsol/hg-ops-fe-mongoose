// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Layers } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  VARIATION_RULE_FORM_DEFAULT_VALUES,
  VARIATION_RULE_SCHEMA,
  VARIATION_RULE_STATUS_OPTIONS,
} from "@/constants/variationRule";
import {
  useCreateVariationRule,
  useUpdateVariationRule,
} from "@/hooks/useVariationRuleHook";
import type {
  VariationRuleUpsertDialogProps,
  VariationRuleValues,
} from "@/types/admin";

// Form to create or update a variation rule
// CMP
const VariationRuleUpsertDialog = ({
  open,
  onClose,
  onSaved,
  variationRule,
}: VariationRuleUpsertDialogProps) => {
  // VARS
  const isEditing = variationRule !== null;
  const defaultValues: VariationRuleValues = variationRule
    ? {
        title: variationRule.title,
        description: variationRule.description,
        status: variationRule.status,
      }
    : VARIATION_RULE_FORM_DEFAULT_VALUES;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VariationRuleValues>({
    resolver: zodResolver(VARIATION_RULE_SCHEMA),
    defaultValues,
  });
  const { mutate: createVariationRule, isPending: isCreating } =
    useCreateVariationRule();
  const { mutate: updateVariationRule, isPending: isUpdating } =
    useUpdateVariationRule();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleValidSubmit = (values: VariationRuleValues) => {
    if (variationRule) {
      updateVariationRule(
        { variationRuleId: variationRule._id, body: values },
        { onSuccess: onSaved },
      );
      return;
    }

    createVariationRule(values, { onSuccess: onSaved });
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={Layers}
      title={isEditing ? "Update variation rule" : "Add variation rule"}
      description={
        isEditing
          ? "Change the details of this rule."
          : "Create a rule for variations."
      }
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add rule"}
        </AppButton>
      }
    >
      <FormInputField
        control={control}
        name="title"
        label="Title"
        placeholder="e.g. Check access before work"
        error={errors.title?.message}
      />

      <FormTextareaField
        control={control}
        name="description"
        label="Description"
        rows={4}
        error={errors.description?.message}
      />

      <FormSelectField
        control={control}
        name="status"
        label="Status"
        options={VARIATION_RULE_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default VariationRuleUpsertDialog;
