// IMPORTS
import { Check, Link as LinkIcon, Shield } from "lucide-react";
import { useState } from "react";

import EmptyState from "@/components/common/EmptyState";
import KeyValueList from "@/components/common/KeyValueList";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import type { JobDetailData } from "@/types/planner";
import type { TimelineItem } from "@/types/ui";

// TYPES
type ConnectChecklistProps = {
  job: JobDetailData;
};

// CMP CMP CMP
const ConnectChecklist = ({ job }: ConnectChecklistProps) => {
  // VARS
  const { connectChecklist } = job;
  const [checked, setChecked] = useState<boolean[]>(() =>
    connectChecklist.map(() => false),
  );
  const [note, setNote] = useState("");
  const [auditEntry, setAuditEntry] = useState<TimelineItem | null>(null);

  const doneCount = checked.filter(Boolean).length;
  const isComplete = doneCount === connectChecklist.length;

  // FUNCTIONS
  const handleToggle = (index: number, value: boolean) => {
    setChecked((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? value : item)),
    );
  };

  // TODO: save the audit entry through the API and use the signed-in planner
  const handleConfirm = () => {
    const when = new Date().toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    setAuditEntry({
      title: `${when} · Connect updated manually`,
      description: `Planner A. Rahman · ${doneCount} of ${connectChecklist.length} items confirmed${note.trim() ? ` · Note: ${note.trim()}` : ""}`,
    });
    toast.add({ type: "success", title: "Audit entry recorded" });
  };

  // JSX JSX JSX
  if (connectChecklist.length === 0) {
    return (
      <EmptyState
        icon={LinkIcon}
        title="Nothing to update in Connect"
        description="This job has no checklist."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Alert variant="info">
        <LinkIcon />
        <AlertDescription>
          <b>Totalmobile Connect is not integrated.</b> HG-Ops does not scrape
          Connect or post to it automatically. You make each update in Connect
          yourself, tick it here, and an audit entry is recorded.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
        {/* DIVIDER Checklist ------------------------- */}
        <SectionCard
          title={`What to update in Connect for ${job.ref}`}
          icon={Check}
          action={
            <StatusBadge
              label={`${doneCount} of ${connectChecklist.length} done`}
              tone={isComplete ? "success" : "warning"}
            />
          }
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3">
              {connectChecklist.map(({ title, detail }, index) => (
                <label key={title} className="flex items-start gap-3">
                  <Checkbox
                    checked={checked[index]}
                    disabled={auditEntry !== null}
                    onCheckedChange={(value) => handleToggle(index, value)}
                    className="mt-0.5"
                  />
                  <span className="flex flex-col">
                    <span className="font-semibold">{title}</span>
                    <span className="text-muted-foreground">{detail}</span>
                  </span>
                </label>
              ))}
            </div>

            <Field>
              <FieldLabel htmlFor="connect-note">
                Note for audit entry (optional)
              </FieldLabel>
              <Input
                id="connect-note"
                placeholder="e.g. Connect updated with Tech support ref 7741"
                value={note}
                disabled={auditEntry !== null}
                onChange={(event) => setNote(event.target.value)}
              />
            </Field>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                leftIcon={<Check />}
                disabled={!isComplete || auditEntry !== null}
                onClick={handleConfirm}
              >
                Confirm Connect updated
              </Button>
              <Button to="?tab=overview" variant="outline">
                Back to job
              </Button>
            </div>

            <p className="text-muted-foreground">
              Confirm is available once every item is ticked.
            </p>
          </div>
        </SectionCard>

        <div className="flex flex-col gap-4">
          {/* DIVIDER Audit entry ------------------------- */}
          <SectionCard title="Audit entry" icon={Shield}>
            {auditEntry ? (
              <Timeline items={[auditEntry]} />
            ) : (
              <p className="text-muted-foreground">
                Entry is written when you confirm.
              </p>
            )}
          </SectionCard>

          {/* DIVIDER Reference ------------------------- */}
          <SectionCard title="Reference" icon={LinkIcon}>
            <KeyValueList items={job.connectReference} />
          </SectionCard>
        </div>
      </div>
    </div>
  );
};

export default ConnectChecklist;
