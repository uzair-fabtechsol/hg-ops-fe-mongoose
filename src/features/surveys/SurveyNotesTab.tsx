// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus } from "lucide-react";
import { useForm } from "react-hook-form";

import FormTextareaField from "@/components/common/FormTextareaField";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { NOTE_SCHEMA } from "@/constants/surveyForms";
import type { NoteValues, SurveyNote } from "@/types/surveys";

import EntryList from "@/components/common/EntryList";

// TYPES
type SurveyNotesTabProps = {
  notes: SurveyNote[];
  isLocked: boolean;
  onAdd: (text: string) => void;
};

// CMP CMP CMP
const SurveyNotesTab = ({ notes, isLocked, onAdd }: SurveyNotesTabProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NoteValues>({
    resolver: zodResolver(NOTE_SCHEMA),
    defaultValues: { text: "" },
  });

  // FUNCTIONS
  const onSubmit = ({ text }: NoteValues) => {
    onAdd(text);
    reset();
  };

  // JSX JSX JSX
  return (
    <SectionCard title="Survey notes" icon={Pencil}>
      <div className="flex flex-col gap-4">
        {!isLocked && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-3"
          >
            <FormTextareaField
              control={control}
              name="text"
              label="Survey note"
              isLabelHidden
              placeholder="Condition of the roof, access, hazards, occupier, anything the planner needs to know"
              error={errors.text?.message}
            />
            <div>
              <Button type="submit" leftIcon={<Plus />}>
                Add note
              </Button>
            </div>
          </form>
        )}

        <EntryList
          entries={notes.map(({ id, time, text }) => ({
            id,
            text,
            meta: time,
          }))}
          emptyText="No notes yet."
        />
      </div>
    </SectionCard>
  );
};

export default SurveyNotesTab;
