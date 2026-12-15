// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Users } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import {
  GANG_COMPANY_OPTIONS,
  GANG_FORM_DEFAULT_VALUES,
  GANG_SCHEMA,
  UNASSIGNED,
} from "@/constants/gang";
import { OPERATIVES } from "@/dummy-data/admin/operatives";
import type { GangDialogProps, GangValues } from "@/types/admin";

// Form to add a gang
// CMP
const GangDialog = ({
  open,
  existingGangs,
  onClose,
  onSubmit,
}: GangDialogProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<GangValues>({
    resolver: zodResolver(GANG_SCHEMA),
    defaultValues: GANG_FORM_DEFAULT_VALUES,
  });

  const company = useWatch({ control, name: "company" });

  // NOTE: roofing gangs take roofing operatives, scaffolding gangs take scaffolding operatives
  const operativeKind =
    company === "HG Scaffolding Ltd" ? "Scaffolding" : "Roofing";
  const memberOptions = [
    { value: UNASSIGNED, label: UNASSIGNED },
    ...OPERATIVES.filter(
      (operative) => operative.company === operativeKind,
    ).map(({ name }) => ({ value: name, label: name })),
  ];

  // FUNCTIONS
  const handleClose = () => {
    reset(GANG_FORM_DEFAULT_VALUES);
    onClose();
  };

  const handleValidSubmit = (values: GangValues) => {
    const code = values.code.trim().toUpperCase();

    const isCodeTaken = existingGangs.some((gang) => gang.code === code);
    if (isCodeTaken) {
      setError("code", { message: `${code} already exists` });
      return;
    }

    onSubmit({ ...values, code });
    handleClose();
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={handleClose}
      icon={Users}
      title="Add gang"
      description="Add a new gang."
      onSubmit={handleSubmit(handleValidSubmit)}
      footer={<AppButton type="submit">Create gang</AppButton>}
    >
      <p className="text-muted-foreground">
        An empty gang appears on the planning board as an unallocated lane.
      </p>

      <FormInputField
        control={control}
        name="code"
        label="Gang code"
        placeholder="e.g. R7"
        error={errors.code?.message}
      />

      <FormSelectField
        control={control}
        name="company"
        label="Company"
        options={GANG_COMPANY_OPTIONS}
        error={errors.company?.message}
      />

      <FormSelectField
        control={control}
        name="leader"
        label="Operative leader / lead"
        options={memberOptions}
        error={errors.leader?.message}
      />

      <FormSelectField
        control={control}
        name="pair"
        label="Second member"
        options={memberOptions}
        error={errors.pair?.message}
      />
    </AppDialog>
  );
};

export default GangDialog;
