// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Check, List, Truck, Wrench } from "lucide-react";
import { useEffect, useState } from "react";

import FormChipsField from "@/components/common/FormChipsField";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import PageFlexCol from "@/components/common/PageFlexCol";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  JOB_MATERIALS_SCHEMA,
  MATERIAL_ITEMS,
  URGENCY_OPTIONS,
} from "@/constants/scafOpJob";
import type { JobMaterialsValues, ScafOpMaterialEntry } from "@/types/scafOp";
import { getCurrentTime } from "@/utils/date";

// TYPES
type JobMaterialsProps = {
  // Tells the page how many lines are used and requested, for example to show them before the job is finished
  onCountsChange: (used: number, requested: number) => void;
};

type MaterialsMode = JobMaterialsValues["mode"];

// CONSTANTS
const MODE_OPTIONS: { value: MaterialsMode; label: string }[] = [
  { value: "used", label: "Record materials used" },
  { value: "request", label: "Request materials" },
];

const ITEM_OPTIONS = MATERIAL_ITEMS.map((value) => ({ value, label: value }));
const URGENCY_ITEMS = URGENCY_OPTIONS.map((value) => ({ value, label: value }));

// Materials used on a scaffold job, and requests to the Controller for more
// CMP CMP CMP
const JobMaterials = ({ onCountsChange }: JobMaterialsProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<JobMaterialsValues>({
    resolver: zodResolver(JOB_MATERIALS_SCHEMA),
    defaultValues: {
      mode: "used",
      item: MATERIAL_ITEMS[0],
      quantity: "1",
      urgency: URGENCY_OPTIONS[0],
      note: "",
    },
  });
  const mode = useWatch({ control, name: "mode" });
  const [used, setUsed] = useState<ScafOpMaterialEntry[]>([]);
  const [requests, setRequests] = useState<ScafOpMaterialEntry[]>([]);

  const usedCount = used.length;
  const requestedCount = requests.length;

  useEffect(() => {
    onCountsChange(usedCount, requestedCount);
  }, [usedCount, requestedCount, onCountsChange]);

  // FUNCTIONS
  // TODO: save the materials and send the request to the Controller through the API
  const handleSave = ({
    mode,
    item,
    quantity,
    urgency,
  }: JobMaterialsValues) => {
    const entry: ScafOpMaterialEntry = {
      id: crypto.randomUUID(),
      item,
      quantity: Number(quantity),
      time: getCurrentTime(),
      urgency: mode === "request" ? urgency : undefined,
    };

    if (mode === "used") {
      setUsed((current) => [entry, ...current]);
      return;
    }

    setRequests((current) => [entry, ...current]);
    toast.add({ type: "success", title: "Request sent to the Controller" });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <FormChipsField
        control={control}
        name="mode"
        label="What to do"
        isLabelHidden
        options={MODE_OPTIONS}
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <SectionCard
          title={
            mode === "used" ? "Used on this job" : "Request more materials"
          }
          icon={Wrench}
        >
          <form
            onSubmit={handleSubmit(handleSave)}
            noValidate
            className="flex flex-col gap-4"
          >
            <FormSelectField
              control={control}
              name="item"
              label="Item"
              options={ITEM_OPTIONS}
            />

            <FormInputField
              control={control}
              name="quantity"
              label="Quantity"
              type="number"
              min={1}
              inputMode="numeric"
              error={errors.quantity?.message}
            />

            {mode === "request" && (
              <>
                <FormSelectField
                  control={control}
                  name="urgency"
                  label="Needed"
                  options={URGENCY_ITEMS}
                />

                <FormInputField
                  control={control}
                  name="note"
                  label="Note for the Controller"
                  placeholder="e.g. Deliver to the rear lane"
                />
              </>
            )}

            <Button type="submit" leftIcon={<Check />} className="w-fit">
              {mode === "used" ? "Record" : "Send request to the Controller"}
            </Button>
          </form>
        </SectionCard>

        <div className="flex flex-col gap-4">
          <SectionCard title="Used" icon={List}>
            {used.length > 0 ? (
              <ul className="flex flex-col divide-y">
                {used.map(({ id, item: name, quantity: amount, time }) => (
                  <li
                    key={id}
                    className="flex flex-col py-2 first:pt-0 last:pb-0"
                  >
                    <b>
                      {name} x {amount}
                    </b>
                    <span className="text-muted-foreground">{time}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">Nothing recorded yet.</p>
            )}
          </SectionCard>

          <SectionCard title="Requested" icon={Truck}>
            {requests.length > 0 ? (
              <ul className="flex flex-col divide-y">
                {requests.map(
                  ({
                    id,
                    item: name,
                    quantity: amount,
                    urgency: when,
                    time,
                  }) => (
                    <li
                      key={id}
                      className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
                    >
                      <span className="flex flex-col">
                        <b>
                          {name} x {amount}
                        </b>
                        <span className="text-muted-foreground">
                          {when} · sent {time}
                        </span>
                      </span>
                      <StatusBadge label="Sent" tone="warning" />
                    </li>
                  ),
                )}
              </ul>
            ) : (
              <p className="text-muted-foreground">No requests.</p>
            )}
          </SectionCard>
        </div>
      </div>
    </PageFlexCol>
  );
};

export default JobMaterials;
