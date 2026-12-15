// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Flag, PencilLine } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  PRIORITY_RULE_FORM_DEFAULT_VALUES,
  PRIORITY_RULE_SCHEMA,
} from "@/constants/priorityRule";
import {
  useCreatePriorityRule,
  useUpdatePriorityRule,
} from "@/hooks/usePriorityRuleHook";
import type {
  PriorityRule,
  UpdatePriorityRuleRequestBody,
} from "@/response-types/priorityRuleResponseType";
import type {
  PriorityRuleFormBody,
  PriorityRuleUpsertDialogProps,
  PriorityRuleValues,
} from "@/types/admin";

// HELPER FUNCTIONS
// The API takes only what changed
const getUpdateBody = (
  body: PriorityRuleFormBody,
  priorityRule: PriorityRule,
): UpdatePriorityRuleRequestBody => {
  const update: UpdatePriorityRuleRequestBody = {};

  if (body.title !== priorityRule.title) update.title = body.title;
  if (body.description !== priorityRule.description) {
    update.description = body.description;
  }
  if (body.targetDays !== priorityRule.targetDays) {
    update.targetDays = body.targetDays;
  }

  return update;
};

// Form to add a priority rule or edit one
// NOTE: mount it only while it is open, so it always starts from the rule's current details
// CMP
const PriorityRuleUpsertDialog = ({
  open,
  onClose,
  onSaved,
  priorityRule,
}: PriorityRuleUpsertDialogProps) => {
  // VARS
  const isEditing = priorityRule !== undefined;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PriorityRuleValues, unknown, PriorityRuleFormBody>({
    resolver: zodResolver(PRIORITY_RULE_SCHEMA),
    defaultValues: priorityRule
      ? {
          title: priorityRule.title,
          description: priorityRule.description,
          targetDays: String(priorityRule.targetDays),
        }
      : PRIORITY_RULE_FORM_DEFAULT_VALUES,
  });
  const { mutate: createPriorityRule, isPending: isCreating } =
    useCreatePriorityRule();
  const { mutate: updatePriorityRule, isPending: isUpdating } =
    useUpdatePriorityRule();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleValidSubmit = (body: PriorityRuleFormBody) => {
    if (!priorityRule) {
      createPriorityRule(body, { onSuccess: onSaved });
      return;
    }

    const update = getUpdateBody(body, priorityRule);
    // The API rejects an update with nothing in it
    if (Object.keys(update).length === 0) {
      onClose();
      return;
    }

    updatePriorityRule(
      { priorityRuleId: priorityRule._id, body: update },
      { onSuccess: onSaved },
    );
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={isEditing ? PencilLine : Flag}
      title={isEditing ? "Edit priority rule" : "Add priority rule"}
      description="Set the target days to complete a job."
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
        placeholder="e.g. 24-hour emergency"
        error={errors.title?.message}
      />

      <FormTextareaField
        control={control}
        name="description"
        label="Description"
        rows={4}
        error={errors.description?.message}
      />

      <FormInputField
        control={control}
        name="targetDays"
        label="Target days"
        hint="The days allowed to complete the job."
        inputMode="numeric"
        placeholder="e.g. 7"
        error={errors.targetDays?.message}
      />
    </AppDialog>
  );
};

export default PriorityRuleUpsertDialog;
