// IMPORTS
import { Clock, File } from "lucide-react";
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import StatusBadge from "@/components/common/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "@/components/ui/toast";
import { PRIORITY_NAMES, SURVEY_STATUS_BADGES } from "@/constants/surveys";
import { SOR_ENTRIES } from "@/dummy-data/admin/sor";
import type { UnallocatedJob } from "@/types/planner";
import type {
  ScaffoldRequest,
  ScaffoldValues,
  SorLineValues,
  SurveyNote,
  SurveyPhoto,
  SurveySorLine,
  SurveyStatus,
  SurveyVariation,
  SurveyWork,
  VariationValues,
} from "@/types/surveys";

import SurveyInstructionsTab from "./SurveyInstructionsTab";
import SurveyNotesTab from "./SurveyNotesTab";
import SurveyPhotosTab from "./SurveyPhotosTab";
import SurveyScaffoldTab from "./SurveyScaffoldTab";
import SurveySorTab from "./SurveySorTab";
import SurveySubmitTab from "./SurveySubmitTab";
import SurveyVariationsTab from "./SurveyVariationsTab";
import SurveyWorksTab from "./SurveyWorksTab";
import { getCurrentTime } from "@/utils/date";

// TYPES
type SurveyWorkspaceProps = {
  job: UnallocatedJob;
};

// The survey of one job: the tabs where the surveyor adds everything, and the submit step
// CMP CMP CMP
const SurveyWorkspace = ({ job }: SurveyWorkspaceProps) => {
  // VARS
  const [view, setView] = useState("instructions");
  const [notes, setNotes] = useState<SurveyNote[]>([]);
  const [photos, setPhotos] = useState<SurveyPhoto[]>([]);
  const [works, setWorks] = useState<SurveyWork[]>([]);
  const [sorLines, setSorLines] = useState<SurveySorLine[]>([]);
  const [requests, setRequests] = useState<ScaffoldRequest[]>([]);
  const [variations, setVariations] = useState<SurveyVariation[]>([]);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);

  const counts = {
    notes: notes.length,
    photos: photos.length,
    works: works.length,
    sor: sorLines.length,
    scaffold: requests.length,
    variations: variations.length,
  };

  const isLocked = submittedAt !== null;
  const hasContent = Object.values(counts).some((count) => count > 0);
  const status: SurveyStatus = isLocked
    ? "submitted"
    : hasContent
      ? "draft"
      : "new";

  const tabs = [
    { value: "instructions", label: "Instructions" },
    { value: "notes", label: "Notes", count: counts.notes },
    { value: "photos", label: "Photographs", count: counts.photos },
    { value: "works", label: "Recommended works", count: counts.works },
    { value: "sor", label: "Draft SOR", count: counts.sor },
    { value: "scaffold", label: "Scaffolding", count: counts.scaffold },
    { value: "variations", label: "Variations", count: counts.variations },
    { value: "submit", label: "Submit" },
  ];

  // FUNCTIONS
  // TODO: save every part of the survey through the API once the backend is available
  const handleAddNote = (text: string) => {
    setNotes((current) => [
      { id: crypto.randomUUID(), time: getCurrentTime(), text },
      ...current,
    ]);
    toast.add({ type: "success", title: "Note added" });
  };

  const handleAddPhoto = (file: File, caption: string) => {
    setPhotos((current) => [
      ...current,
      { id: crypto.randomUUID(), url: URL.createObjectURL(file), caption },
    ]);
    toast.add({ type: "success", title: "Photo added" });
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((current) => {
      const removed = current.find((photo) => photo.id === id);

      // Frees the memory of the preview of the removed photo
      if (removed) URL.revokeObjectURL(removed.url);

      return current.filter((photo) => photo.id !== id);
    });
  };

  const handleAddWork = (text: string) => {
    setWorks((current) => [
      ...current,
      { id: crypto.randomUUID(), time: getCurrentTime(), text },
    ]);
    toast.add({ type: "success", title: "Recommended work added" });
  };

  const handleRemoveWork = (id: string) =>
    setWorks((current) => current.filter((work) => work.id !== id));

  // A code that is already listed only gets its new quantity
  const handleAddSorLine = ({ code, quantity }: SorLineValues) => {
    const entry = SOR_ENTRIES.find((item) => item.code === code);

    if (!entry) return;

    const line = {
      code,
      description: entry.description,
      unit: entry.unit,
      quantity: Number(quantity),
    };

    setSorLines((current) =>
      current.some((item) => item.code === code)
        ? current.map((item) => (item.code === code ? line : item))
        : [...current, line],
    );
    toast.add({ type: "success", title: "Draft SOR line added" });
  };

  const handleRemoveSorLine = (code: string) =>
    setSorLines((current) => current.filter((line) => line.code !== code));

  const handleAddVariation = ({ text, estimate }: VariationValues) => {
    setVariations((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        time: getCurrentTime(),
        text,
        estimate: estimate === "" ? null : Number(estimate),
      },
    ]);
    toast.add({ type: "success", title: "Proposed variation recorded" });
  };

  const handleRemoveVariation = (id: string) =>
    setVariations((current) => current.filter((item) => item.id !== id));

  // The reference is a placeholder until the API gives the real one
  const handleRaiseScaffold = ({ location, height, width }: ScaffoldValues) => {
    setRequests((current) => [
      {
        ref: `SCF-${String(current.length + 1).padStart(4, "0")}`,
        location,
        height,
        width,
      },
      ...current,
    ]);
    toast.add({
      type: "success",
      title:
        "Scaffolding request raised. It goes to the planner for client approval.",
    });
  };

  const handleSubmit = () => {
    if (counts.notes === 0 || counts.photos === 0) {
      toast.add({
        type: "error",
        title: "Add at least one note and one photograph before submitting.",
      });
      return;
    }

    setSubmittedAt(getCurrentTime());
    toast.add({
      type: "success",
      title: "Proposal submitted: pending planner review",
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading={`${job.ref} · ${job.address}`}
        pageDescription={`${PRIORITY_NAMES[job.priority]} · ${job.deadlineLabel}`}
        pageHeaderRightSection={
          <StatusBadge {...SURVEY_STATUS_BADGES[status]} />
        }
      />

      {/* TODO: show the approved and returned states once the planner review is available */}
      {isLocked ? (
        <Alert variant="warning">
          <Clock />
          <AlertDescription>
            <b>Proposal sent at {submittedAt}: pending planner review.</b>{" "}
            Nothing here is final or approved until the planner approves it.
            Read only while it is being reviewed.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="info">
          <File />
          <AlertDescription>
            Everything you add is a <b>proposal</b>. It becomes final only when
            the planner approves it.
          </AlertDescription>
        </Alert>
      )}

      <div className="overflow-x-auto overflow-y-hidden">
        <SegmentedToggle
          options={tabs.map(({ value, label, count }) => ({
            value,
            label: count ? `${label} · ${count}` : label,
          }))}
          value={view}
          onChange={setView}
          ariaLabel="Survey section"
        />
      </div>

      {view === "instructions" && <SurveyInstructionsTab job={job} />}
      {view === "notes" && (
        <SurveyNotesTab notes={notes} isLocked={isLocked} onAdd={handleAddNote} />
      )}
      {view === "photos" && (
        <SurveyPhotosTab
          photos={photos}
          isLocked={isLocked}
          onAdd={handleAddPhoto}
          onRemove={handleRemovePhoto}
        />
      )}
      {view === "works" && (
        <SurveyWorksTab
          works={works}
          isLocked={isLocked}
          onAdd={handleAddWork}
          onRemove={handleRemoveWork}
        />
      )}
      {view === "sor" && (
        <SurveySorTab
          lines={sorLines}
          isLocked={isLocked}
          onAdd={handleAddSorLine}
          onRemove={handleRemoveSorLine}
        />
      )}
      {view === "scaffold" && (
        <SurveyScaffoldTab
          jobRef={job.ref}
          requests={requests}
          photoCount={counts.photos}
          isLocked={isLocked}
          onRaise={handleRaiseScaffold}
        />
      )}
      {view === "variations" && (
        <SurveyVariationsTab
          variations={variations}
          isLocked={isLocked}
          onAdd={handleAddVariation}
          onRemove={handleRemoveVariation}
        />
      )}
      {view === "submit" && (
        <SurveySubmitTab counts={counts} isLocked={isLocked} onSubmit={handleSubmit} />
      )}
    </PageFlexCol>
  );
};

export default SurveyWorkspace;
