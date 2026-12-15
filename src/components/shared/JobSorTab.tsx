// IMPORTS
import { Search, Tag } from "lucide-react";
import { Fragment, useEffect, useState } from "react";

import AppSearchBar from "@/components/common/AppSearchBar";
import PageFlexCol from "@/components/common/PageFlexCol";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/components/ui/toast";
import {
  SOR_CATALOGUE,
  SOR_TOTAL_CODES,
} from "@/dummy-data/shared/sorCatalogue";
import type { ExtraSorLine, SorCatalogueItem } from "@/types/operative";
import type { SorRequiredLine } from "@/types/shared";

import SorQuantityDialog from "./SorQuantityDialog";

// TYPES
type JobSorTabProps = {
  // The agreed lines of the job
  sorLines: SorRequiredLine[];
  // Goes back to the screen the tab was opened from
  onBack: () => void;
  backLabel: string;
  // Tells the page how far the codes are, for example to check them before the job ends
  onProgressChange?: (progress: SorProgress) => void;
};

export type SorProgress = {
  completeLines: number;
  // True once any quantity is recorded or any extra code is added
  hasProgress: boolean;
};

// CMP CMP CMP
const JobSorTab = ({
  sorLines,
  onBack,
  backLabel,
  onProgressChange,
}: JobSorTabProps) => {
  // VARS
  const [done, setDone] = useState<Record<string, number>>({});
  const [extras, setExtras] = useState<ExtraSorLine[]>([]);
  const [recording, setRecording] = useState<SorRequiredLine | null>(null);
  const [adding, setAdding] = useState<SorCatalogueItem | null>(null);
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const results = query
    ? SOR_CATALOGUE.filter(({ code, description }) =>
        `${code} ${description}`.toLowerCase().includes(query),
      )
    : [];

  const completeLines = sorLines.filter(
    ({ code, quantity }) => (done[code] ?? 0) >= quantity,
  ).length;

  const hasProgress =
    extras.length > 0 || Object.values(done).some((quantity) => quantity > 0);

  useEffect(() => {
    onProgressChange?.({ completeLines, hasProgress });
  }, [completeLines, hasProgress, onProgressChange]);

  // FUNCTIONS
  // TODO: save the quantities through the API once the backend is available
  const handleRecord = (quantity: number) => {
    if (!recording) return;

    setDone((current) => ({ ...current, [recording.code]: quantity }));
    toast.add({
      type: "success",
      title:
        quantity >= recording.quantity
          ? `${recording.code} marked complete`
          : `${recording.code} recorded`,
    });
  };

  // A code on the agreed list only adds to its quantity, any other code is extra work
  const handleAdd = (quantity: number) => {
    if (!adding) return;

    const agreed = sorLines.some(({ code }) => code === adding.code);

    if (agreed) {
      setDone((current) => ({
        ...current,
        [adding.code]: (current[adding.code] ?? 0) + quantity,
      }));
      toast.add({
        type: "success",
        title: `${adding.code} is on the agreed list: quantity added`,
      });
      return;
    }

    setExtras((current) => [...current, { ...adding, quantity }]);
    toast.add({
      type: "success",
      title: `${adding.code} added as extra work. Planners notified.`,
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <SectionCard
          title="Required and done"
          icon={Tag}
          action={
            <span className="text-muted-foreground">
              {completeLines} of {sorLines.length} lines complete
            </span>
          }
        >
          <div className="flex flex-col gap-4">
            <ItemGroup className="gap-0">
              {sorLines.map((line, index) => {
                const quantityDone = done[line.code] ?? 0;
                const isDone = quantityDone >= line.quantity;

                return (
                  <Fragment key={line.code}>
                    {index > 0 && <ItemSeparator />}
                    <Item className="px-0 py-3">
                      <ItemContent className="gap-0.5">
                        <ItemTitle className="font-semibold">
                          {line.code}
                        </ItemTitle>
                        <ItemDescription>{line.description}</ItemDescription>
                      </ItemContent>
                      <ItemActions className="w-44 flex-col items-stretch gap-1">
                        <Progress
                          value={Math.min(
                            100,
                            (quantityDone / line.quantity) * 100,
                          )}
                        />
                        <small className="text-muted-foreground">
                          {quantityDone} of {line.quantity} {line.unit}
                        </small>
                      </ItemActions>
                      <ItemActions>
                        <Button
                          variant={isDone ? "outline" : "default"}
                          onClick={() => setRecording(line)}
                        >
                          {isDone ? "Done" : "Record"}
                        </Button>
                      </ItemActions>
                    </Item>
                  </Fragment>
                );
              })}

              {extras.map((extra) => (
                <Fragment key={extra.code}>
                  <ItemSeparator />
                  <Item className="px-0 py-3">
                    <ItemContent className="gap-0.5">
                      <ItemTitle className="font-semibold">
                        {extra.code}
                        <StatusBadge label="Extra" tone="warning" />
                      </ItemTitle>
                      <ItemDescription>{extra.description}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <small className="text-muted-foreground">
                        {extra.quantity} {extra.unit}
                      </small>
                    </ItemActions>
                  </Item>
                </Fragment>
              ))}
            </ItemGroup>

            <p className="text-muted-foreground">
              Required is the agreed quantity from the client price list. Tap{" "}
              <b>Record</b> to say how much is done. Codes added beyond the
              agreed list are flagged to the office as extra work.
            </p>

            <Button fullWidth onClick={onBack}>
              {backLabel}
            </Button>
          </div>
        </SectionCard>

        <SectionCard
          title="Add another code"
          icon={Search}
          action={
            <span className="text-muted-foreground">
              {query
                ? `${results.length} of ${SOR_TOTAL_CODES.toLocaleString("en-GB")} shown`
                : "Ready"}
            </span>
          }
        >
          <div className="flex flex-col gap-4">
            <AppSearchBar
              placeholder="Type a code or words, e.g. flashing"
              onChange={setSearch}
            />
            <p className="text-muted-foreground">
              Searches {SOR_TOTAL_CODES.toLocaleString("en-GB")} codes. The list
              is stored on this tablet so it works offline.
            </p>

            {query && results.length === 0 && (
              <p className="text-center text-muted-foreground">
                No codes match. Check spelling or ask the office.
              </p>
            )}

            {results.length > 0 && (
              <ItemGroup className="gap-0">
                {results.map((result, index) => (
                  <Fragment key={result.code}>
                    {index > 0 && <ItemSeparator />}
                    <Item className="px-0 py-3">
                      <ItemContent className="gap-0.5">
                        <ItemTitle className="font-semibold">
                          {result.code}
                        </ItemTitle>
                        <ItemDescription>
                          {result.description} ({result.unit})
                        </ItemDescription>
                      </ItemContent>
                      <ItemActions>
                        <Button onClick={() => setAdding(result)}>Add</Button>
                      </ItemActions>
                    </Item>
                  </Fragment>
                ))}
              </ItemGroup>
            )}
          </div>
        </SectionCard>
      </div>

      <SorQuantityDialog
        open={recording !== null}
        title={recording ? `Record ${recording.code}` : ""}
        description={
          recording ? `Required: ${recording.quantity} ${recording.unit}` : ""
        }
        details={recording?.description}
        label={
          recording ? `Quantity done (${recording.unit})` : "Quantity done"
        }
        initialQuantity={recording ? String(done[recording.code] ?? "") : ""}
        submitLabel="Save"
        shortcut={
          recording
            ? { label: "All done", quantity: recording.quantity }
            : undefined
        }
        onClose={() => setRecording(null)}
        onSubmit={handleRecord}
      />

      <SorQuantityDialog
        open={adding !== null}
        title={adding ? `Add ${adding.code}` : ""}
        description="Add it as extra work."
        details={adding?.description}
        label="Quantity"
        initialQuantity="1"
        submitLabel="Add as extra work"
        hint="This code is not on the agreed list. The planners are told it is extra work."
        onClose={() => setAdding(null)}
        onSubmit={handleAdd}
      />
    </PageFlexCol>
  );
};

export default JobSorTab;
