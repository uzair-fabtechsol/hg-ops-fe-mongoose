// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Tag } from "lucide-react";
import { useForm } from "react-hook-form";

import AppTable from "@/components/common/AppTable";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { SOR_LINE_SCHEMA } from "@/constants/surveyForms";
import { SOR_ENTRIES } from "@/dummy-data/admin/sor";
import type { SorLineValues, SurveySorLine } from "@/types/surveys";
import type { AppTableColumn } from "@/types/ui";

// TYPES
type SurveySorTabProps = {
  lines: SurveySorLine[];
  isLocked: boolean;
  onAdd: (values: SorLineValues) => void;
  onRemove: (code: string) => void;
};

// CONSTANTS
const CODE_OPTIONS = SOR_ENTRIES.map(({ code, description }) => ({
  value: code,
  label: `${code} · ${description}`,
}));

const DEFAULT_VALUES: SorLineValues = { code: "", quantity: "" };

// CMP CMP CMP
const SurveySorTab = ({
  lines,
  isLocked,
  onAdd,
  onRemove,
}: SurveySorTabProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SorLineValues>({
    resolver: zodResolver(SOR_LINE_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  const onSubmit = (values: SorLineValues) => {
    onAdd(values);
    reset(DEFAULT_VALUES);
  };

  const columns: AppTableColumn<SurveySorLine>[] = [
    {
      key: "code",
      label: "Code",
      render: ({ code }) => <span className="font-semibold">{code}</span>,
    },
    { key: "description", label: "Description" },
    {
      key: "quantity",
      label: "Qty",
      align: "right",
      render: ({ quantity, unit }) => `${quantity} ${unit}`,
    },
    {
      key: "actions",
      label: "",
      align: "right",
      render: ({ code }) =>
        isLocked ? null : (
          <Button variant="destructive" onClick={() => onRemove(code)}>
            Remove
          </Button>
        ),
    },
  ];

  // JSX JSX JSX
  return (
    <SectionCard
      title="Draft SOR codes and quantities"
      icon={Tag}
      action={
        <StatusBadge label="Draft: the planner confirms" tone="warning" />
      }
    >
      <div className="flex flex-col gap-4">
        {!isLocked && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormSelectField
                control={control}
                name="code"
                label="SOR code"
                options={CODE_OPTIONS}
                placeholder="Choose a code"
                error={errors.code?.message}
              />
              <FormInputField
                control={control}
                name="quantity"
                label="Quantity"
                type="number"
                min="0"
                step="any"
                placeholder="e.g. 24"
                error={errors.quantity?.message}
              />
            </div>
            <div>
              <Button type="submit" leftIcon={<Plus />}>
                Add draft line
              </Button>
            </div>
          </form>
        )}

        <AppTable columns={columns} data={lines} />
      </div>
    </SectionCard>
  );
};

export default SurveySorTab;
