// IMPORTS
import { Shield, TriangleAlert } from "lucide-react";

import { useState } from "react";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import ItemsList from "@/components/common/ItemsList";
import PageFlexCol from "@/components/common/PageFlexCol";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { RAMS_TEMPLATE_VERSION } from "@/dummy-data/admin/ramsTemplates";
import type { RamsQuestion } from "@/types/admin";
import type { ItemsListItem } from "@/types/ui";

// TYPES
type RamsQuestionsSectionProps = {
  questions: RamsQuestion[];
};

// HELPER FUNCTIONS
const getDescription = ({ helpText, photo }: RamsQuestion) =>
  `${helpText || "No help text"}${photo ? " · photo asked" : ""}`;

// The warning and the numbered list of questions of one safety check
// CMP CMP CMP
const RamsQuestionsSection = ({ questions }: RamsQuestionsSectionProps) => {
  // VARS
  const [isResetOpen, setIsResetOpen] = useState(false);

  const items: ItemsListItem[] = questions.map((question, index) => ({
    tag: String(index + 1),
    title: question.text,
    description: getDescription(question),
    badge: question.isCritical
      ? { label: "Critical", tone: "danger" }
      : { label: "Standard", tone: "neutral" },
    action: { label: "Edit" },
  }));

  // FUNCTIONS
  // TODO: reset the template through the API once the backend is available
  const handleReset = () => {
    toast.add({
      type: "success",
      title: "Reset to the default questions. Audited.",
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <Alert variant="warning">
        <TriangleAlert />
        <AlertDescription>
          Questions marked <b>critical</b> stop the job and send a notification
          to the planners if answered No. Changes apply to checks started after
          saving; completed checks keep the wording they were answered with.
        </AlertDescription>
      </Alert>

      <SectionCard
        title="Questions"
        icon={Shield}
        action={
          <span className="text-muted-foreground">
            Version {RAMS_TEMPLATE_VERSION} · {questions.length} questions
          </span>
        }
      >
        <div className="flex flex-col gap-4">
          <ItemsList items={items} />
          <div>
            <Button variant="outline" onClick={() => setIsResetOpen(true)}>
              Reset to the default questions
            </Button>
          </div>
        </div>
      </SectionCard>

      <ConfirmDialog
        open={isResetOpen}
        title="Reset to the default questions"
        description="Your changes will be replaced."
        message="Your changes to this template are replaced by the default questions. Completed checks keep the wording they were answered with."
        confirmLabel="Reset"
        variant="danger"
        onConfirm={handleReset}
        onClose={() => setIsResetOpen(false)}
      />
    </PageFlexCol>
  );
};

export default RamsQuestionsSection;
