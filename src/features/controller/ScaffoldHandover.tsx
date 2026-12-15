// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
  Camera,
  Check,
  Download,
  FileText,
  Pencil,
  Upload,
} from "lucide-react";
import { useState } from "react";

import BackButton from "@/components/common/BackButton";
import CardGrid from "@/components/common/CardGrid";
import FormSelectField from "@/components/common/FormSelectField";
import FormTextareaField from "@/components/common/FormTextareaField";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import ReadOnlyField from "@/components/common/ReadOnlyField";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { SCAFFOLD_HANDOVER_SCHEMA } from "@/constants/scaffoldHandover";
import type {
  HandoverDetails,
  ScaffoldDetail,
  ScaffoldHandoverValues,
  ScaffoldJobRow,
} from "@/types/controller";
import { formatMoney } from "@/utils/format";
import { hasHandoverCertificate } from "@/utils/scaffold";

// TYPES
type ScaffoldHandoverProps = {
  job: ScaffoldJobRow;
  detail: ScaffoldDetail;
  onBack: () => void;
};

// CONSTANTS
const LOADING_OPTIONS = ["Light duty", "General purpose", "Heavy duty"].map(
  (value) => ({ value, label: value }),
);

const STEPS = [
  "1 Part 2 details",
  "2 Certificate and NASC",
  "3 Handed over, billable",
];

// CMP CMP CMP
const ScaffoldHandover = ({ job, detail, onBack }: ScaffoldHandoverProps) => {
  // VARS
  const { scaffold } = job;
  // A scaffold that was handed over before has its certificate and NASC sheet on file
  const wasHandedOver = hasHandoverCertificate(job);

  const handover: HandoverDetails = detail.handover ?? {
    handedOverBy: job.member,
    handedOverAt: detail.handedOverOn ?? "–",
    receivedBy: detail.client,
    loading: "General purpose",
    notes: "",
    photos: ["Front", "Ties", "Base"],
  };

  const { control, handleSubmit, setValue } = useForm<ScaffoldHandoverValues>({
    resolver: zodResolver(SCAFFOLD_HANDOVER_SCHEMA),
    defaultValues: {
      loading: handover.loading,
      notes: handover.notes,
      nascFile: wasHandedOver ? `NASC-${scaffold}-official.pdf` : "",
    },
  });
  const loading = useWatch({ control, name: "loading" });
  const nascFile = useWatch({ control, name: "nascFile" });
  const [isDone, setIsDone] = useState(wasHandedOver);

  const nextInspection = job.safety.kind === "pass" ? job.safety.nextDue : "–";
  // Steps before the current one are shown as done
  const currentStep = isDone ? STEPS.length : 1;

  // FUNCTIONS
  // TODO: upload the official NASC sheet through the API, for now only its name is kept
  const handleAttach = () => {
    setValue("nascFile", `NASC-${scaffold}-official.pdf`);
    toast.add({ type: "success", title: "Official NASC sheet attached" });
  };

  // TODO: record the handover through the API and add the scaffold to the open billing batch
  const handleConfirm = () => {
    setIsDone(true);
    toast.add({ type: "success", title: "Handover recorded" });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} label={`Back to ${scaffold}`} />

      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading={`Handover · ${scaffold}`}
        pageDescription={`${job.site}${job.source ? ` · ${job.source}` : ""}`}
        pageHeaderRightSection={
          <StatusBadge
            label={isDone ? "Handed over" : "Draft"}
            tone={isDone ? "success" : "warning"}
          />
        }
      />

      <div className="flex flex-col gap-4">
        {/* DIVIDER Steps ------------------------- */}
        <div className="flex flex-wrap gap-2">
          {STEPS.map((step, index) => {
            let variant: "success" | "default" | "outline" = "outline";

            if (index < currentStep - 1 || isDone) variant = "success";
            else if (index === currentStep - 1) variant = "default";

            return (
              <Badge key={step} variant={variant}>
                {step}
              </Badge>
            );
          })}
        </div>

        {isDone && (
          <Alert variant="success">
            <Check />
            <AlertDescription>
              <b>Handover recorded.</b> {scaffold} is billable
              {detail.value === null
                ? ""
                : ` (${formatMoney(detail.value)})`}{" "}
              and queued for the open billing batch.
              <Button
                to="/controller/weekly-billing"
                variant="link"
                className="ml-1 h-auto p-0"
              >
                Open batch
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit(handleConfirm)} noValidate>
          <CardGrid columns={2}>
            <div className="flex flex-col gap-4">
              {/* DIVIDER Part 2 handover ------------------------- */}
              <SectionCard title="Part 2 scaffolder handover" icon={Pencil}>
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <ReadOnlyField
                      label="Handed over by"
                      value={handover.handedOverBy}
                    />

                    <ReadOnlyField
                      label="Handover date and time"
                      value={handover.handedOverAt}
                    />

                    <ReadOnlyField
                      label="Received by"
                      value={handover.receivedBy}
                    />

                    <FormSelectField
                      control={control}
                      name="loading"
                      label="Permitted loading"
                      options={LOADING_OPTIONS}
                      disabled={isDone}
                    />

                    <FormTextareaField
                      control={control}
                      name="notes"
                      label="Notes"
                      disabled={isDone}
                      fieldClassName="sm:col-span-2"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {handover.photos.map((caption) => (
                      <div key={caption} className="flex flex-col gap-1">
                        {/* NOTE: the real photos come from the gang tablet, so a placeholder stands in */}
                        <div className="flex aspect-[4/3] items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                          <Camera className="size-6" />
                        </div>
                        <span className="text-muted-foreground">{caption}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-muted-foreground">
                    Photos and signature details come from the gang&apos;s
                    tablet.
                  </p>
                </div>
              </SectionCard>

              {/* DIVIDER Official NASC sheet ------------------------- */}
              <SectionCard title="Official NASC sheet" icon={Upload}>
                <div className="flex flex-col gap-3">
                  <Alert variant="warning">
                    <FileText />
                    <AlertDescription>
                      HG-Ops never reproduces the NASC form. Attach the official
                      sheet as a scan or PDF.
                    </AlertDescription>
                  </Alert>

                  {nascFile ? (
                    <div className="flex flex-wrap items-center gap-3 rounded-lg border p-4">
                      <Check className="size-4 text-success" />
                      <b>{nascFile}</b>
                      <StatusBadge label="Attached" tone="success" />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-6 text-center">
                      <b>No NASC sheet attached</b>
                      <Button
                        variant="outline"
                        leftIcon={<Upload />}
                        onClick={handleAttach}
                      >
                        Attach NASC sheet (PDF/JPG)
                      </Button>
                    </div>
                  )}
                </div>
              </SectionCard>
            </div>

            <div className="flex flex-col gap-4">
              {/* DIVIDER Certificate preview ------------------------- */}
              <SectionCard
                title="Certificate preview"
                icon={FileText}
                action={
                  <span className="text-muted-foreground">
                    generated by HG-Ops
                  </span>
                }
              >
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-3 rounded-lg border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <b>HG Scaffolding Ltd</b>
                        <p className="text-muted-foreground">
                          Scaffold handover certificate
                        </p>
                      </div>
                      <div className="text-right">
                        <b>{scaffold}</b>
                        <p className="text-muted-foreground">
                          {handover.handedOverAt}
                        </p>
                      </div>
                    </div>
                    <KeyValueList
                      items={[
                        { label: "Site", value: job.site },
                        { label: "Client", value: detail.client },
                        {
                          label: "Reference",
                          value: job.source ?? "Standalone",
                        },
                        { label: "Duty", value: loading },
                        { label: "Next inspection", value: nextInspection },
                        { label: "Scaffolder", value: handover.handedOverBy },
                        { label: "Received", value: handover.receivedBy },
                      ]}
                    />
                    <p className="text-muted-foreground">
                      PDF: HG-{scaffold}-handover.pdf · 2 pages
                    </p>
                  </div>

                  {/* TODO: download the generated certificate once the backend is available */}
                  <Button
                    variant="outline"
                    leftIcon={<Download />}
                    className="w-fit"
                    onClick={() =>
                      toast.add({
                        type: "success",
                        title: "PDF download (design preview)",
                      })
                    }
                  >
                    Download PDF
                  </Button>
                </div>
              </SectionCard>

              {/* DIVIDER Complete handover ------------------------- */}
              <SectionCard title="Complete handover" icon={Check}>
                <div className="flex flex-col gap-3">
                  <p className="text-muted-foreground">
                    Billable immediately after handover at 100% of the
                    client-approved value
                    {detail.value === null
                      ? ""
                      : ` (${formatMoney(detail.value)})`}{" "}
                    and added to the next weekly batch.
                  </p>
                  <Button
                    type="submit"
                    leftIcon={<Check />}
                    disabled={!nascFile || isDone}
                  >
                    Confirm handover
                  </Button>
                  {!isDone && (
                    <p className="text-muted-foreground">
                      {nascFile ? "Ready." : "Attach the NASC sheet to enable."}
                    </p>
                  )}
                </div>
              </SectionCard>
            </div>
          </CardGrid>
        </form>

        <p className="text-muted-foreground">Sample data for design review.</p>
      </div>
    </PageFlexCol>
  );
};

export default ScaffoldHandover;
