// IMPORTS
import { Check, Layers, Plus, TrendingUp } from "lucide-react";
import { useState } from "react";

import AppTable from "@/components/common/AppTable";
import BackButton from "@/components/common/BackButton";
import CardGrid from "@/components/common/CardGrid";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { ALLOCATION_JOBS } from "@/constants/supplierInvoice";
import type { AllocationLine, SupplierInvoice } from "@/types/planner";
import type { AppTableColumn, MetricItem, StatCardItem } from "@/types/ui";
import { formatExactMoney, parseMoney } from "@/utils/format";

// TYPES
type InvoiceAllocationProps = {
  invoice: SupplierInvoice;
  onBack: () => void;
  onCreditNote: () => void;
  onReconciled: (invoiceNo: string) => void;
};

// CONSTANTS
const JOB_OPTIONS = ALLOCATION_JOBS.map(({ value }) => ({
  value,
  label: value,
}));

// Starting split for the invoice in the design, every other invoice starts with one line
const SAMPLE_SPLIT: Record<
  string,
  { job: string; description: string; amount: string }[]
> = {
  "LRS-77455": [
    {
      job: "LBS-48213",
      description: "Membrane and battens",
      amount: "1480.40",
    },
    { job: "LBS-48140", description: "Slates", amount: "500.00" },
  ],
};

// HELPER FUNCTIONS
const toCents = (value: string) => Math.round(parseMoney(value) * 100);

const getStartLines = ({ invoiceNo, net }: SupplierInvoice): AllocationLine[] =>
  (
    SAMPLE_SPLIT[invoiceNo] ?? [
      {
        job: ALLOCATION_JOBS[0].value,
        description: "",
        amount: net.toFixed(2),
      },
    ]
  ).map((line, index) => ({ id: index, ...line }));

// CMP CMP CMP
const InvoiceAllocation = ({
  invoice,
  onBack,
  onCreditNote,
  onReconciled,
}: InvoiceAllocationProps) => {
  // VARS
  const [lines, setLines] = useState(() => getStartLines(invoice));
  const [nextId, setNextId] = useState(lines.length);
  // An invoice that is already allocated has been reconciled before
  const [isReconciled, setIsReconciled] = useState(
    invoice.state === "allocated",
  );

  const netCents = Math.round(invoice.net * 100);
  const allocatedCents = lines.reduce(
    (total, { amount }) => total + toCents(amount),
    0,
  );
  const remainingCents = netCents - allocatedCents;
  const isBalanced = remainingCents === 0;

  let remainingNote = "Must reach £0.00 to reconcile";
  if (isBalanced) remainingNote = "Fully allocated";
  else if (remainingCents < 0) remainingNote = "Over-allocated";

  const summary: StatCardItem[] = [
    {
      label: "Invoice net",
      value: formatExactMoney(invoice.net),
      icon: Layers,
      description: "excluding VAT",
    },
    {
      label: "Allocated",
      value: formatExactMoney(allocatedCents / 100),
      icon: Check,
      description: "split across jobs",
    },
    {
      label: "Remaining",
      value: formatExactMoney(remainingCents / 100),
      icon: TrendingUp,
      description: remainingNote,
    },
  ];

  // Two lines can be for the same job, so the amounts are added up per job
  const centsByJob = new Map<string, number>();
  lines.forEach(({ job, amount }) =>
    centsByJob.set(job, (centsByJob.get(job) ?? 0) + toCents(amount)),
  );
  const costEffects: MetricItem[] = [...centsByJob].map(([job, cents]) => ({
    label: `${job} materials cost`,
    value: `+${formatExactMoney(cents / 100)}`,
  }));

  // FUNCTIONS
  const handleLineChange = (id: number, change: Partial<AllocationLine>) => {
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, ...change } : line)),
    );
  };

  const handleAddLine = () => {
    setLines((current) => [
      ...current,
      {
        id: nextId,
        job: ALLOCATION_JOBS[0].value,
        description: "",
        amount: "0.00",
      },
    ]);
    setNextId((current) => current + 1);
  };

  const handleRemoveLine = (id: number) => {
    setLines((current) => current.filter((line) => line.id !== id));
  };

  // The last line takes the rounding difference, so the split always adds up
  const handleSplitEvenly = () => {
    const share = Math.floor(netCents / lines.length);

    setLines((current) =>
      current.map((line, index) => ({
        ...line,
        amount: (
          (index === current.length - 1
            ? netCents - share * (current.length - 1)
            : share) / 100
        ).toFixed(2),
      })),
    );
  };

  // TODO: add each line to the job's materials cost through the API
  const handleReconcile = () => {
    setIsReconciled(true);
    onReconciled(invoice.invoiceNo);
    toast.add({
      type: "success",
      title: "Invoice reconciled. Costs added to job cost",
    });
  };

  const columns: AppTableColumn<AllocationLine>[] = [
    {
      key: "job",
      label: "Job",
      render: ({ id, job }) => (
        <Select
          items={JOB_OPTIONS}
          value={job}
          disabled={isReconciled}
          onValueChange={(value) =>
            handleLineChange(id, { job: value ?? ALLOCATION_JOBS[0].value })
          }
        >
          <SelectTrigger aria-label="Job" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {JOB_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      key: "site",
      label: "Site",
      render: ({ job }) => (
        <span className="text-muted-foreground">
          {ALLOCATION_JOBS.find(({ value }) => value === job)?.address}
        </span>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: ({ id, description }) => (
        <Input
          aria-label="Description"
          value={description}
          disabled={isReconciled}
          onChange={(event) =>
            handleLineChange(id, { description: event.target.value })
          }
        />
      ),
    },
    {
      key: "amount",
      label: "Amount (£)",
      align: "right",
      render: ({ id, amount }) => (
        <Input
          aria-label="Amount"
          inputMode="decimal"
          className="ml-auto w-28 text-right"
          value={amount}
          disabled={isReconciled}
          onChange={(event) =>
            handleLineChange(id, { amount: event.target.value })
          }
        />
      ),
    },
    {
      key: "remove",
      label: "",
      render: ({ id }) => (
        <Button
          variant="destructive"
          disabled={isReconciled || lines.length === 1}
          onClick={() => handleRemoveLine(id)}
        >
          Remove
        </Button>
      ),
    },
  ];

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <BackButton onBack={onBack} label="Back to Monday task" />

      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading={`Allocate invoice ${invoice.invoiceNo}`}
        pageDescription={`${invoice.supplier} · ${invoice.date} 2026 · net ${formatExactMoney(invoice.net)}`}
        pageHeaderRightSection={
          isReconciled ? (
            <StatusBadge label="Reconciled" tone="success" />
          ) : (
            <StatusBadge
              label={isBalanced ? "Ready to reconcile" : "Unreconciled"}
              tone={isBalanced ? "success" : "warning"}
            />
          )
        }
      />

      <div className="flex flex-col gap-4">
        {/* DIVIDER Summary ------------------------- */}
        <CardGrid columns={3}>
          {summary.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </CardGrid>

        {/* DIVIDER Split across jobs ------------------------- */}
        <SectionCard title="Split across jobs" icon={Layers}>
          <div className="flex flex-col gap-3">
            <AppTable columns={columns} data={lines} />
            {!isReconciled && (
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  leftIcon={<Plus />}
                  onClick={handleAddLine}
                >
                  Add job line
                </Button>
                <Button variant="outline" onClick={handleSplitEvenly}>
                  Split evenly
                </Button>
              </div>
            )}
          </div>
        </SectionCard>

        <CardGrid columns={2}>
          {/* DIVIDER Effect on job cost ------------------------- */}
          <SectionCard title="Effect on job cost" icon={TrendingUp}>
            <div className="flex flex-col gap-3">
              <p className="text-muted-foreground">
                On reconcile, each line is added to that job&apos;s materials
                cost.
              </p>
              <KeyValueList items={costEffects} />
            </div>
          </SectionCard>

          {/* DIVIDER Reconcile ------------------------- */}
          <SectionCard title="Reconcile invoice" icon={Check}>
            <div className="flex flex-col gap-3">
              <p className="text-muted-foreground">
                Allocated total must equal invoice net. Credit notes are
                recorded separately against this invoice.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={onCreditNote}>
                  Record credit note
                </Button>
                <Button
                  leftIcon={<Check />}
                  disabled={!isBalanced || isReconciled}
                  onClick={handleReconcile}
                >
                  Reconcile
                </Button>
              </div>
            </div>
          </SectionCard>
        </CardGrid>

        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default InvoiceAllocation;
