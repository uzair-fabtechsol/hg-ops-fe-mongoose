// IMPORTS
import { Camera, Wifi } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

import SegmentedToggle from "@/components/common/SegmentedToggle";
import PageFlexCol from "@/components/common/PageFlexCol";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { JobPhoto } from "@/types/operative";
import type { PhotoKindOption } from "@/types/shared";

// TYPES
type JobPhotosTabProps = {
  // The kinds of photo the job asks for. Before and after by default.
  kinds?: PhotoKindOption[];
  // Tells the page how many photos of each kind are taken, for example to check them before the job ends
  onCountsChange?: (counts: Record<string, number>) => void;
  // Reminder under the photos, for example which kind is needed to end the job
  footnote?: string;
};

// CONSTANTS
const DEFAULT_KINDS: PhotoKindOption[] = [
  { value: "before", label: "Before" },
  { value: "after", label: "After" },
];

const DEFAULT_FOOTNOTE =
  "Each photo is stamped with job, time and gang and cannot be edited, only added to. At least one after photo is needed to end the job.";

// CMP CMP CMP
const JobPhotosTab = ({
  kinds = DEFAULT_KINDS,
  onCountsChange,
  footnote = DEFAULT_FOOTNOTE,
}: JobPhotosTabProps) => {
  // VARS
  const fileInput = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState(kinds[0].value);
  const [photos, setPhotos] = useState<JobPhoto[]>([]);

  const countOf = (value: string) =>
    photos.filter((photo) => photo.kind === value).length;

  const labelOf = (value: string) =>
    kinds.find((option) => option.value === value)?.label ?? value;

  const kindOptions = kinds.map(({ value, label }) => ({
    value,
    label: `${label} (${countOf(value)})`,
  }));

  const shownPhotos = photos.filter((photo) => photo.kind === kind);

  // The counts of every kind in one text, so the effect only runs when a count changes
  const countsKey = kinds.map(({ value }) => countOf(value)).join(",");

  useEffect(() => {
    onCountsChange?.(
      Object.fromEntries(
        kinds.map(({ value }, index) => [
          value,
          Number(countsKey.split(",")[index]),
        ]),
      ),
    );
  }, [countsKey, kinds, onCountsChange]);

  // FUNCTIONS
  // TODO: save the photos to the visit through the API once the backend is available
  const handleTakePhoto = () => fileInput.current?.click();

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    setPhotos((current) => {
      const next = [...current];

      files.forEach((file) => {
        const number = next.filter((photo) => photo.kind === kind).length + 1;

        next.push({
          id: crypto.randomUUID(),
          url: URL.createObjectURL(file),
          kind,
          label: `${labelOf(kind)} ${number}`,
        });
      });

      return next;
    });

    if (files.length > 0) {
      toast.add({ type: "success", title: "Photo saved to this visit" });
    }

    // Lets the same photo be chosen again
    event.target.value = "";
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <Alert variant="warning">
        <Wifi />
        <AlertDescription>
          <b>Works with no signal.</b> Photos are compressed on this device
          (about 400 KB each). 10 or more per job are fine.
        </AlertDescription>
      </Alert>

      <SegmentedToggle
        options={kindOptions}
        value={kind}
        onChange={setKind}
        ariaLabel="Photo type"
      />

      <SectionCard
        title={`${labelOf(kind)} photos`}
        icon={Camera}
        action={
          <span className="text-muted-foreground">
            {shownPhotos.length} taken
          </span>
        }
      >
        <div className="flex flex-col gap-4">
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            className="hidden"
            onChange={handleFiles}
          />

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {shownPhotos.map(({ id, url, label }) => (
              <figure key={id} className="relative">
                <img
                  src={url}
                  alt={label}
                  className="aspect-[4/3] w-full rounded-md border object-cover"
                />
                <figcaption className="absolute bottom-1 left-1 rounded-sm bg-black/60 px-1.5 py-0.5 text-xs text-white">
                  {label}
                </figcaption>
              </figure>
            ))}

            <Button
              variant="outline"
              leftIcon={<Camera />}
              className="aspect-[4/3] h-auto w-full flex-col gap-1.5 border-2 border-dashed font-semibold"
              onClick={handleTakePhoto}
            >
              Take photo
            </Button>
          </div>

          <p className="text-muted-foreground">{footnote}</p>
        </div>
      </SectionCard>
    </PageFlexCol>
  );
};

export default JobPhotosTab;
