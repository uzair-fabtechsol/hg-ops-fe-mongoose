// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { List, Plus } from "lucide-react";
import { useForm } from "react-hook-form";

import FormInputField from "@/components/common/FormInputField";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { WORK_SCHEMA } from "@/constants/surveyForms";
import type { NoteValues, SurveyWork } from "@/types/surveys";

import EntryList from "@/components/common/EntryList";

// TYPES
type SurveyWorksTabProps = {
  works: SurveyWork[];
  isLocked: boolean;
  onAdd: (text: string) => void;
  onRemove: (id: string) => void;
};

// CMP CMP CMP
const SurveyWorksTab = ({
  works,
  isLocked,
  onAdd,
  onRemove,
}: SurveyWorksTabProps) => {
  // VARS
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NoteValues>({
    resolver: zodResolver(WORK_SCHEMA),
    defaultValues: { text: "" },
  });

  // FUNCTIONS
  const onSubmit = ({ text }: NoteValues) => {
    onAdd(text);
    reset();
  };

  // JSX JSX JSX
  return (
    <SectionCard title="Recommended works" icon={List}>
      <div className="flex flex-col gap-4">
        {!isLocked && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-3"
          >
            <FormInputField
              control={control}
              name="text"
              label="Recommended work"
              isLabelHidden
              placeholder="e.g. Strip and re-slate rear pitch, renew two lead flashings"
              error={errors.text?.message}
            />
            <div>
              <Button type="submit" leftIcon={<Plus />}>
                Add recommended work
              </Button>
            </div>
          </form>
        )}

        <EntryList
          entries={works.map(({ id, time, text }) => ({
            id,
            text,
            meta: time,
          }))}
          emptyText="None yet."
          onRemove={isLocked ? undefined : onRemove}
        />
      </div>
    </SectionCard>
  );
};

export default SurveyWorksTab;
