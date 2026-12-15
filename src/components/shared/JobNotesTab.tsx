// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Check, List, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import EntryList from "@/components/common/EntryList";
import FormChipsField from "@/components/common/FormChipsField";
import FormTextareaField from "@/components/common/FormTextareaField";
import PageFlexCol from "@/components/common/PageFlexCol";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { JOB_NOTE_SCHEMA, NOTE_SCOPE_OPTIONS } from "@/constants/operativeJob";
import type { JobNote, JobNoteValues } from "@/types/operative";
import { getCurrentTime } from "@/utils/date";

// TYPES
type JobNotesTabProps = {
  // Tells the page how many notes are added, for example to check them before the job ends
  onCountChange?: (count: number) => void;
};

// CMP CMP CMP
const JobNotesTab = ({ onCountChange }: JobNotesTabProps) => {
  // VARS
  const [notes, setNotes] = useState<JobNote[]>([]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<JobNoteValues>({
    resolver: zodResolver(JOB_NOTE_SCHEMA),
    defaultValues: { scope: "visit", text: "" },
  });

  const noteCount = notes.length;

  useEffect(() => {
    onCountChange?.(noteCount);
  }, [noteCount, onCountChange]);

  // FUNCTIONS
  // TODO: save the note to the visit through the API once the backend is available
  const onSubmit = ({ scope, text }: JobNoteValues) => {
    setNotes((current) => [
      { id: crypto.randomUUID(), scope, time: getCurrentTime(), text },
      ...current,
    ]);
    // The next note keeps the same scope
    reset({ scope, text: "" });
    toast.add({ type: "success", title: "Note saved to the visit" });
  };

  const handleAttachPhoto = () => {
    toast.add({ type: "success", title: "Photo attached to the note" });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <SectionCard title="Add a note" icon={Pencil}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-4"
          >
            <FormChipsField
              control={control}
              name="scope"
              label="Note applies to"
              isLabelHidden
              options={NOTE_SCOPE_OPTIONS}
            />

            <FormTextareaField
              control={control}
              name="text"
              label="Note"
              isLabelHidden
              className="min-h-48"
              placeholder="Type what the office or the next gang needs to know..."
              error={errors.text?.message}
            />

            <div className="flex flex-wrap gap-3">
              <Button type="submit" leftIcon={<Check />}>
                Save note
              </Button>
              <Button
                type="button"
                variant="outline"
                leftIcon={<Camera />}
                onClick={handleAttachPhoto}
              >
                Attach photo
              </Button>
            </div>

            <p className="text-muted-foreground">
              <b>This visit</b> notes belong to today&apos;s visit.{" "}
              <b>Whole job</b> notes are carried forward to every later visit.
            </p>
          </form>
        </SectionCard>

        <SectionCard
          title="Notes so far"
          icon={List}
          action={
            <span className="text-muted-foreground">
              {notes.length} on this job
            </span>
          }
        >
          <div className="flex flex-col gap-4">
            <EntryList
              entries={notes.map(({ id, scope: noteScope, time, text }) => ({
                id,
                text,
                meta: `${noteScope === "job" ? "Job" : "Visit"} note · ${time}`,
              }))}
              emptyText="No notes yet."
            />
            <p className="text-muted-foreground">
              Notes are append-only: they cannot be edited, only added to.
            </p>
          </div>
        </SectionCard>
      </div>
    </PageFlexCol>
  );
};

export default JobNotesTab;
