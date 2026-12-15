// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { File, Plus } from "lucide-react";
import { useForm } from "react-hook-form";

import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { VARIATION_SCHEMA } from "@/constants/surveyForms";
import type { SurveyVariation, VariationValues } from "@/types/surveys";
import { formatExactMoney } from "@/utils/format";

import EntryList from "@/components/common/EntryList";

// TYPES
type SurveyVariationsTabProps = {
  variations: SurveyVariation[];
  isLocked: boolean;
  onAdd: (values: VariationValues) => void;
  onRemove: (id: string) => void;
};

// CONSTANTS
const DEFAULT_VALUES: VariationValues = { text: "", estimate: "" };

// CMP CMP CMP
const SurveyVariationsTab = ({
  variations,
  isLocked,
  onAdd,
  onRemove,
}: SurveyVariationsTabProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VariationValues>({
    resolver: zodResolver(VARIATION_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  const onSubmit = (values: VariationValues) => {
    onAdd(values);
    reset(DEFAULT_VALUES);
  };

  const getMeta = ({ time, estimate }: SurveyVariation) =>
    [
      time,
      estimate !== null ? `est. ${formatExactMoney(estimate)}` : null,
      "proposed, the planner and client decide",
    ]
      .filter(Boolean)
      .join(" · ");

  // JSX JSX JSX
  return (
    <SectionCard title="Proposed variations" icon={File}>
      <div className="flex flex-col gap-4">
        {!isLocked && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormTextareaField
                control={control}
                name="text"
                label="What changes from the original instruction"
                placeholder="e.g. Chimney stack needs rebuilding, not just repointing"
                error={errors.text?.message}
                fieldClassName="sm:col-span-2"
              />

              <FormInputField
                control={control}
                name="estimate"
                label="Estimated extra value (£, optional)"
                type="number"
                min="0"
                step="any"
                error={errors.estimate?.message}
              />
            </div>
            <div>
              <Button type="submit" leftIcon={<Plus />}>
                Record proposed variation
              </Button>
            </div>
          </form>
        )}

        <EntryList
          entries={variations.map((variation) => ({
            id: variation.id,
            text: variation.text,
            meta: getMeta(variation),
          }))}
          emptyText="None recorded."
          onRemove={isLocked ? undefined : onRemove}
        />
      </div>
    </SectionCard>
  );
};

export default SurveyVariationsTab;
