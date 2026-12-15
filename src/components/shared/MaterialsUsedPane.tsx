// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Box, Plus, Truck } from "lucide-react";
import { Fragment } from "react";

import FormInputField from "@/components/common/FormInputField";
import FormStepperField from "@/components/common/FormStepperField";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { toast } from "@/components/ui/toast";
import { MATERIALS_USED_SCHEMA } from "@/constants/materials";
import { VAN_STOCK } from "@/dummy-data/operative/jobs";
import type { UsedMaterial } from "@/types/operative";
import type { MaterialsUsedValues } from "@/types/shared";

// TYPES
type MaterialsUsedPaneProps = {
  jobRef: string;
  used: UsedMaterial[];
  onAdd: (items: { item: string; quantity: number }[]) => void;
};

// CONSTANTS
const EMPTY_VALUES: MaterialsUsedValues = {
  quantities: VAN_STOCK.map(() => 0),
  other: "",
};

// CMP CMP CMP
const MaterialsUsedPane = ({ jobRef, used, onAdd }: MaterialsUsedPaneProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MaterialsUsedValues>({
    resolver: zodResolver(MATERIALS_USED_SCHEMA),
    defaultValues: EMPTY_VALUES,
  });

  // What is left on the van after the materials already used
  const getOnVan = (name: string, onVan: number) =>
    Math.max(
      0,
      onVan -
        used
          .filter(({ item }) => item === name)
          .reduce((sum, { quantity }) => sum + quantity, 0),
    );

  // FUNCTIONS
  const handleAdd = ({ quantities, other }: MaterialsUsedValues) => {
    const items = VAN_STOCK.map(({ name }, index) => ({
      item: name,
      quantity: quantities[index] ?? 0,
    })).filter(({ quantity }) => quantity > 0);

    if (other) items.push({ item: other, quantity: 1 });

    onAdd(items);
    reset(EMPTY_VALUES);
    toast.add({ type: "success", title: "Added to the job" });
  };

  // JSX JSX JSX
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <SectionCard title="Add from van stock" icon={Truck}>
        <form
          onSubmit={handleSubmit(handleAdd)}
          noValidate
          className="flex flex-col gap-4"
        >
          <ItemGroup className="gap-0">
            {VAN_STOCK.map(({ name, onVan }, index) => {
              const available = getOnVan(name, onVan);

              return (
                <Fragment key={name}>
                  {index > 0 && <ItemSeparator />}
                  <Item className="px-0 py-3">
                    <ItemContent className="gap-0.5">
                      <ItemTitle className="font-semibold">{name}</ItemTitle>
                      <ItemDescription>On van: {available}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <FormStepperField
                        control={control}
                        name={`quantities.${index}`}
                        label={name}
                        isLabelHidden
                        max={available}
                      />
                    </ItemActions>
                  </Item>
                </Fragment>
              );
            })}
          </ItemGroup>

          <FormInputField
            control={control}
            name="other"
            label="Other material (not on van)"
            placeholder="e.g. Ridge tiles x 12 (merchant, receipt photo)"
            error={errors.other?.message}
          />

          <div>
            <Button type="submit" leftIcon={<Plus />}>
              Add to job
            </Button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Used on this job" icon={Box}>
        <div className="flex flex-col gap-4">
          {used.length === 0 && (
            <p className="text-muted-foreground">Nothing recorded yet.</p>
          )}

          {used.length > 0 && (
            <ItemGroup className="gap-0">
              {used.map(({ id, item, quantity, time }, index) => (
                <Fragment key={id}>
                  {index > 0 && <ItemSeparator />}
                  <Item className="px-0 py-3">
                    <ItemContent className="gap-0.5">
                      <ItemTitle className="font-semibold">{item}</ItemTitle>
                      <ItemDescription>
                        Van R2 · {jobRef} · {time}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <b>{quantity}</b>
                    </ItemActions>
                  </Item>
                </Fragment>
              ))}
            </ItemGroup>
          )}

          <p className="text-muted-foreground">
            Quantities only. No costs shown in this app.
          </p>
        </div>
      </SectionCard>
    </div>
  );
};

export default MaterialsUsedPane;
