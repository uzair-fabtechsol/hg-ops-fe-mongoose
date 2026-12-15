// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, CircleHelp, List, Plus, User } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import FormInputField from "@/components/common/FormInputField";
import FormSection from "@/components/common/FormSection";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  STANDALONE_CUSTOMERS,
  STANDALONE_JOB_SCHEMA,
  STANDALONE_NEXT_STEPS,
  STANDALONE_PRIORITIES,
  STANDALONE_TYPES,
} from "@/constants/standaloneJob";
import type { StandaloneJobValues } from "@/types/controller";

// CONSTANTS
const FULL_WIDTH = "sm:col-span-2";

const DEFAULT_VALUES: StandaloneJobValues = {
  customer: STANDALONE_CUSTOMERS[0].value,
  contractReference: "",
  siteAddress: "",
  type: STANDALONE_TYPES[0].value,
  priority: STANDALONE_PRIORITIES[0].value,
  agreedValue: "",
  requiredBy: "",
  scopeNotes: "",
};

// CMP CMP CMP
const NewStandaloneJobTab = () => {
  // VARS
  const [createdMessage, setCreatedMessage] = useState("");

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StandaloneJobValues>({
    resolver: zodResolver(STANDALONE_JOB_SCHEMA),
    defaultValues: DEFAULT_VALUES,
  });

  // FUNCTIONS
  // TODO: send the new standalone job to the API once the backend is available.
  // The API must also refuse a duplicate contract reference.
  const onSubmit = (values: StandaloneJobValues) => {
    const customerName =
      STANDALONE_CUSTOMERS.find(({ value }) => value === values.customer)
        ?.label ?? values.customer;

    setCreatedMessage(
      `Standalone job created for ${customerName} (${values.contractReference}) and added to the erections queue.`,
    );
    toast.add({ type: "success", title: "Standalone job created" });
    reset(DEFAULT_VALUES);
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="New standalone scaffold job"
        pageDescription="Customer and contract only. It joins the same queue, erection, inspection and strike flow."
      />

      <div className="flex flex-col gap-4">
        <Alert>
          <CircleHelp />
          <AlertDescription>
            Billing for standalone jobs is reported apart from intercompany
            (Houston Group Roofing) billing.
          </AlertDescription>
        </Alert>

        {createdMessage && (
          <Alert variant="success">
            <Check />
            <AlertDescription>{createdMessage}</AlertDescription>
          </Alert>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[2fr_1fr]"
        >
          {/* DIVIDER Customer and site ------------------------- */}
          <FormSection number={1} title="Customer and site">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormSelectField
                control={control}
                name="customer"
                label="Customer *"
                options={STANDALONE_CUSTOMERS}
                error={errors.customer?.message}
              />

              <FormInputField
                control={control}
                name="contractReference"
                label="Contract / PO reference *"
                error={errors.contractReference?.message}
              />

              <FormInputField
                control={control}
                name="siteAddress"
                label="Site address *"
                error={errors.siteAddress?.message}
                fieldClassName={FULL_WIDTH}
              />

              <FormSelectField
                control={control}
                name="type"
                label="Type"
                options={STANDALONE_TYPES}
                error={errors.type?.message}
              />

              <FormSelectField
                control={control}
                name="priority"
                label="Priority"
                options={STANDALONE_PRIORITIES}
                error={errors.priority?.message}
              />

              <FormInputField
                control={control}
                name="agreedValue"
                label="Agreed value (excl. VAT) *"
                inputMode="decimal"
                placeholder="6,200.00"
                leftIcon={<span className="font-bold">£</span>}
                error={errors.agreedValue?.message}
              />

              <FormInputField
                control={control}
                name="requiredBy"
                label="Required by"
                type="date"
              />

              <FormTextareaField
                control={control}
                name="scopeNotes"
                label="Scope notes"
                fieldClassName={FULL_WIDTH}
              />
            </div>
          </FormSection>

          <div className="flex flex-col gap-4">
            {/* DIVIDER What happens next ------------------------- */}
            <SectionCard title="What happens next" icon={List}>
              <ul className="flex flex-col gap-3">
                {STANDALONE_NEXT_STEPS.map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>

            {/* DIVIDER Create ------------------------- */}
            <SectionCard title="Create" icon={User}>
              <div className="flex flex-col gap-4">
                <p className="text-muted-foreground">
                  A customer, site, contract reference and value are required.
                  Duplicate contract references are refused.
                </p>
                <Button type="submit" fullWidth leftIcon={<Plus />}>
                  Create standalone job
                </Button>
              </div>
            </SectionCard>
          </div>
        </form>
      </div>
    </PageFlexCol>
  );
};

export default NewStandaloneJobTab;
