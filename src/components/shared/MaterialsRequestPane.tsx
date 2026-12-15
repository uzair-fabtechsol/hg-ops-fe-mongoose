// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, List, Truck } from "lucide-react";
import { Fragment } from "react";
import { useForm } from "react-hook-form";

import FormChipsField from "@/components/common/FormChipsField";
import FormInputField from "@/components/common/FormInputField";
import FormTextareaField from "@/components/common/FormTextareaField";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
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
import {
  DELIVER_OPTIONS,
  MATERIAL_REQUEST_SCHEMA,
  MATERIAL_SUGGESTIONS,
  URGENCY_OPTIONS,
} from "@/constants/operativeJob";
import type { MaterialRequest, MaterialRequestValues } from "@/types/operative";

// TYPES
type MaterialsRequestPaneProps = {
  requests: MaterialRequest[];
  onSend: (values: MaterialRequestValues) => void;
};

// CONSTANTS
const DEFAULT_VALUES: MaterialRequestValues = {
  item: "",
  quantity: "1",
  urgency: URGENCY_OPTIONS[0].value,
  deliverTo: DELIVER_OPTIONS[0].value,
  note: "",
};

// CMP CMP CMP
const MaterialsRequestPane = ({
  requests,
  onSend,
}: MaterialsRequestPaneProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MaterialRequestValues>({
    resolver: zodResolver(MATERIAL_REQUEST_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  const onSubmit = (values: MaterialRequestValues) => {
    onSend(values);
    reset(DEFAULT_VALUES);
  };

  // JSX JSX JSX
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <SectionCard title="Request materials from the office" icon={Truck}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          <p className="text-muted-foreground">
            For anything you need and do not have on the van. The planners are
            notified straight away.
          </p>

          <FormInputField
            control={control}
            name="item"
            label="Material needed *"
            list="material-suggestions"
            placeholder="Type or choose, e.g. Natural slate 500x250"
            error={errors.item?.message}
          />
          <datalist id="material-suggestions">
            {MATERIAL_SUGGESTIONS.map((suggestion) => (
              <option key={suggestion} value={suggestion} />
            ))}
          </datalist>

          <FormInputField
            control={control}
            name="quantity"
            label="Quantity *"
            type="number"
            inputMode="decimal"
            error={errors.quantity?.message}
          />

          <FormChipsField
            control={control}
            name="urgency"
            label="When is it needed?"
            options={URGENCY_OPTIONS}
          />

          <FormChipsField
            control={control}
            name="deliverTo"
            label="Deliver to"
            options={DELIVER_OPTIONS}
          />

          <FormTextareaField
            control={control}
            name="note"
            label="Note for the planner"
            placeholder="Why it is needed, measurements, anything that helps"
          />

          <div>
            <Button type="submit" rightIcon={<ArrowRight />}>
              Send request
            </Button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Requests on this job" icon={List}>
        <div className="flex flex-col gap-4">
          {requests.length === 0 && (
            <p className="text-muted-foreground">No requests yet.</p>
          )}
          {requests.length > 0 && (
            <ItemGroup className="gap-0">
              {requests.map((request, index) => (
                <Fragment key={request.id}>
                  {index > 0 && <ItemSeparator />}
                  <Item className="px-0 py-3">
                    <ItemContent className="gap-0.5">
                      <ItemTitle className="font-semibold">
                        {request.item} x {request.quantity}
                      </ItemTitle>
                      <ItemDescription>
                        {request.urgency}, deliver to {request.deliverTo} · sent{" "}
                        {request.time}
                        {request.note && ` · ${request.note}`}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <StatusBadge label="Sent to planner" tone="neutral" />
                    </ItemActions>
                  </Item>
                </Fragment>
              ))}
            </ItemGroup>
          )}
          <p className="text-muted-foreground">
            Requests appear in the planners&apos; notifications. Quantities
            only, no costs.
          </p>
        </div>
      </SectionCard>
    </div>
  );
};

export default MaterialsRequestPane;
