// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Construction, Plus } from "lucide-react";
import { useForm } from "react-hook-form";

import FormInputField from "@/components/common/FormInputField";
import FormMultiChipsField from "@/components/common/FormMultiChipsField";
import FormTextareaField from "@/components/common/FormTextareaField";
import ItemsList from "@/components/common/ItemsList";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import {
  SCAFFOLD_REQUIREMENTS,
  SCAFFOLD_SCHEMA,
} from "@/constants/surveyForms";
import type { ScaffoldRequest, ScaffoldValues } from "@/types/surveys";
import type { ItemsListItem } from "@/types/ui";

// TYPES
type SurveyScaffoldTabProps = {
  jobRef: string;
  requests: ScaffoldRequest[];
  photoCount: number;
  isLocked: boolean;
  onRaise: (values: ScaffoldValues) => void;
};

// CONSTANTS
const DEFAULT_VALUES: ScaffoldValues = {
  location: "",
  height: "",
  width: "",
  neededBy: "",
  details: "",
  requirements: [],
};

// CMP CMP CMP
const SurveyScaffoldTab = ({
  jobRef,
  requests,
  photoCount,
  isLocked,
  onRaise,
}: SurveyScaffoldTabProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ScaffoldValues>({
    resolver: zodResolver(SCAFFOLD_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  const requestItems: ItemsListItem[] = requests.map((request) => ({
    title: `${request.ref} · ${request.location}`,
    description: `${request.height} m high x ${request.width} m wide · raised by Ops Leader`,
    badge: { label: "With the planner", tone: "warning" },
  }));

  // FUNCTIONS
  const onSubmit = (values: ScaffoldValues) => {
    onRaise(values);
    reset(DEFAULT_VALUES);
  };

  // JSX JSX JSX
  return (
    <SectionCard
      title={`Scaffolding request against ${jobRef}`}
      icon={Construction}
    >
      <div className="flex flex-col gap-4">
        {requestItems.length > 0 && <ItemsList items={requestItems} />}

        {!isLocked && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInputField
                control={control}
                name="location"
                label="Where on the building"
                placeholder="e.g. Rear elevation, two storeys"
                error={errors.location?.message}
                fieldClassName="sm:col-span-2"
              />

              <FormInputField
                control={control}
                name="height"
                label="Rough height (m)"
                type="number"
                step="any"
                error={errors.height?.message}
              />

              <FormInputField
                control={control}
                name="width"
                label="Rough width / length (m)"
                type="number"
                step="any"
                error={errors.width?.message}
              />

              <FormInputField
                control={control}
                name="neededBy"
                label="Needed by"
                placeholder="e.g. Before 2 Nov"
              />

              <FormMultiChipsField
                control={control}
                name="requirements"
                label="Requirements"
                options={SCAFFOLD_REQUIREMENTS}
                fieldClassName="sm:col-span-2"
              />

              <FormTextareaField
                control={control}
                name="details"
                label="Details"
                placeholder="Anything the Controller should know"
                fieldClassName="sm:col-span-2"
              />
            </div>

            <p className="text-muted-foreground">
              Your survey photographs ({photoCount}) go with the request. The
              planner sends it to the client, and the Scaff-Ops Controller
              allocates a gang once the client approves.
            </p>

            <div>
              <Button type="submit" leftIcon={<Plus />}>
                Raise scaffolding request
              </Button>
            </div>
          </form>
        )}
      </div>
    </SectionCard>
  );
};

export default SurveyScaffoldTab;
