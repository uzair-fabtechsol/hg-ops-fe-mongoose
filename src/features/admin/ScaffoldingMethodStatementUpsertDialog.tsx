// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ListOrdered } from "lucide-react";
import { useForm } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import {
  SCAFFOLDING_METHOD_STATEMENT_ACTIVITY_OPTIONS,
  SCAFFOLDING_METHOD_STATEMENT_FORM_DEFAULT_VALUES,
  SCAFFOLDING_METHOD_STATEMENT_SCHEMA,
  SCAFFOLDING_METHOD_STATEMENT_STATUS_OPTIONS,
} from "@/constants/scaffoldingMethodStatement";
import {
  useCreateScaffoldingMethodStatement,
  useUpdateScaffoldingMethodStatement,
} from "@/hooks/useScaffoldingMethodStatementHook";
import type {
  ScaffoldingMethodStatementFormBody,
  ScaffoldingMethodStatementUpsertDialogProps,
  ScaffoldingMethodStatementValues,
} from "@/types/admin";

// Form to create or update a scaffolding method statement step
// CMP
const ScaffoldingMethodStatementUpsertDialog = ({
  open,
  onClose,
  onSaved,
  scaffoldingMethodStatement,
}: ScaffoldingMethodStatementUpsertDialogProps) => {
  // VARS
  const isEditing = scaffoldingMethodStatement !== null;
  const defaultValues: ScaffoldingMethodStatementValues =
    scaffoldingMethodStatement
      ? {
          activityType: scaffoldingMethodStatement.activityType,
          stepOrder: String(scaffoldingMethodStatement.stepOrder),
          title: scaffoldingMethodStatement.title,
          description: scaffoldingMethodStatement.description ?? "",
          status: scaffoldingMethodStatement.status,
        }
      : SCAFFOLDING_METHOD_STATEMENT_FORM_DEFAULT_VALUES;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<
    ScaffoldingMethodStatementValues,
    unknown,
    ScaffoldingMethodStatementFormBody
  >({
    resolver: zodResolver(SCAFFOLDING_METHOD_STATEMENT_SCHEMA),
    defaultValues,
  });
  const { mutate: create, isPending: isCreating } =
    useCreateScaffoldingMethodStatement();
  const { mutate: update, isPending: isUpdating } =
    useUpdateScaffoldingMethodStatement();
  const isSaving = isCreating || isUpdating;

  // FUNCTIONS
  const handleValidSubmit = ({
    description,
    ...values
  }: ScaffoldingMethodStatementFormBody) => {
    if (scaffoldingMethodStatement) {
      // NOTE: null clears the description on the server
      update(
        {
          scaffoldingMethodStatementId: scaffoldingMethodStatement._id,
          body: { ...values, description: description || null },
        },
        { onSuccess: onSaved },
      );
      return;
    }

    // NOTE: the API rejects an empty description, so it is left out when empty
    create(
      { ...values, ...(description && { description }) },
      { onSuccess: onSaved },
    );
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      icon={ListOrdered}
      title={isEditing ? "Update step" : "Add step"}
      description={
        isEditing
          ? "Change the details of this step."
          : "Create a step for the scaffolding method statement."
      }
      isLocked={isSaving}
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={
        <AppButton type="submit" loading={isSaving}>
          {isEditing ? "Save changes" : "Add step"}
        </AppButton>
      }
    >
      <FormSelectField
        control={control}
        name="activityType"
        label="Activity"
        options={SCAFFOLDING_METHOD_STATEMENT_ACTIVITY_OPTIONS}
        error={errors.activityType?.message}
      />

      <FormInputField
        control={control}
        name="stepOrder"
        label="Step number"
        inputMode="numeric"
        placeholder="e.g. 1"
        error={errors.stepOrder?.message}
      />

      <FormInputField
        control={control}
        name="title"
        label="Title"
        placeholder="e.g. Secure the work area"
        error={errors.title?.message}
      />

      <FormTextareaField
        control={control}
        name="description"
        label="Description (optional)"
        rows={4}
        error={errors.description?.message}
      />

      <FormSelectField
        control={control}
        name="status"
        label="Status"
        options={SCAFFOLDING_METHOD_STATEMENT_STATUS_OPTIONS}
        error={errors.status?.message}
      />
    </AppDialog>
  );
};

export default ScaffoldingMethodStatementUpsertDialog;
