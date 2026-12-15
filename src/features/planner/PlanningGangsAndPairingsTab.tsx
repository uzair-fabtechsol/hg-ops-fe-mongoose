// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ArrowLeftRight,
  Check,
  Clock,
  TriangleAlert,
  User,
  Users,
} from "lucide-react";
import { useState } from "react";

import AppDialog from "@/components/common/AppDialog";
import FormInputField from "@/components/common/FormInputField";
import FormSelectField from "@/components/common/FormSelectField";
import ItemsList from "@/components/common/ItemsList";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PAIRING_SCHEMA } from "@/constants/planner";
import type { PairingValues } from "@/types/planner";
import type { TimelineItem } from "@/types/ui";

// TYPES
type Gang = {
  name: string;
  leader: string;
  operative: string;
  today: string;
  // Set when the pairing was changed for some dates
  note?: string;
};

// CONSTANTS
const INITIAL_GANGS: Gang[] = [
  { name: "R1", leader: "S. Khan", operative: "T. Brown", today: "LBS-48177" },
  {
    name: "R2",
    leader: "J. Patel",
    operative: "M. Evans",
    today: "LBS-48213, LBS-48177, LBS-48244",
  },
  { name: "R3", leader: "D. Shaw", operative: "L. Green", today: "LBS-48102" },
  { name: "R4", leader: "P. Ward", operative: "N. Ali", today: "PRV-0112" },
  {
    name: "R5",
    leader: "C. Hall",
    operative: "B. Young",
    today: "LBS-48140, LBS-48230",
  },
  { name: "R6", leader: "K. Reid", operative: "O. Cole", today: "None today" },
];

const INITIAL_HISTORY: TimelineItem[] = [
  {
    title: "15 Oct · R6 pairing restored",
    description: "O. Cole back from leave · A. Rahman",
  },
  {
    title: "12 Oct · R6 covered by R1 operative T. Brown",
    description: "O. Cole on leave · A. Rahman",
    tone: "warning",
  },
  { title: "1 Oct · Gangs R1 to R6 set up", description: "Admin" },
];

const WHO_IS_OFF_OPTIONS = ["Operative", "Leader"];

const COVER_OPTIONS = [
  "T. Brown (R1)",
  "B. Young (R5)",
  "N. Ali (R4)",
  "Floating operative",
];

const EMPTY_FORM: PairingValues = {
  gang: INITIAL_GANGS[0].name,
  whoIsOff: WHO_IS_OFF_OPTIONS[0],
  coverFrom: COVER_OPTIONS[0],
  dates: "20 to 22 Oct 2026",
  reason: "",
};

// CMP CMP CMP
const PlanningGangsAndPairingsTab = () => {
  // VARS
  const [gangs, setGangs] = useState(INITIAL_GANGS);
  const [history, setHistory] = useState(INITIAL_HISTORY);
  const [recordedGang, setRecordedGang] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PairingValues>({
    resolver: zodResolver(PAIRING_SCHEMA),
    defaultValues: EMPTY_FORM,
  });

  const gangOptions = gangs.map(({ name, leader, operative }) => ({
    value: name,
    label: `${name} (${leader} / ${operative})`,
  }));

  // FUNCTIONS
  const handleOpenDialog = () => setIsDialogOpen(true);

  // The next time the dialog opens it starts from an empty form
  const handleClose = () => {
    reset(EMPTY_FORM);
    setIsDialogOpen(false);
  };

  const handleSave = ({
    gang: gangName,
    whoIsOff,
    coverFrom,
    dates,
    reason,
  }: PairingValues) => {
    const who = whoIsOff.toLowerCase();

    setGangs((current) =>
      current.map((gang) =>
        gang.name === gangName
          ? {
              ...gang,
              note: `${dates}: ${who} off (${reason}), covered by ${coverFrom}`,
            }
          : gang,
      ),
    );
    // TODO: use the signed-in planner's name instead of the sample one
    setHistory((current) => [
      {
        title: `${dates} · ${gangName} ${who} off, covered by ${coverFrom}`,
        description: `${reason} · A. Rahman`,
        tone: "warning",
      },
      ...current,
    ]);
    setRecordedGang(gangName);
    handleClose();
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      {/* DIVIDER Header ------------------------- */}
      <PageHeader
        pageHeading="Gangs and pairings"
        pageDescription="Each gang is a leader and an operative. Every change is recorded."
        pageHeaderRightSection={
          <Button leftIcon={<Users />} onClick={handleOpenDialog}>
            Change pairing
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        {recordedGang && (
          <Alert>
            <Check />
            <AlertDescription>
              <b>Change recorded for {recordedGang}.</b> The planning board now
              shows the new pairing for those dates.
            </AlertDescription>
          </Alert>
        )}

        {/* DIVIDER Gangs ------------------------- */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gangs.map(({ name, leader, operative, today, note }) => (
            <Card key={name} className="rounded-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-semibold">
                  <span className="flex size-8 items-center justify-center rounded-md bg-muted font-bold text-primary-light">
                    {name}
                  </span>
                  Gang {name}
                </CardTitle>
                {note && (
                  <CardAction>
                    <StatusBadge label="Changed" tone="warning" />
                  </CardAction>
                )}
              </CardHeader>

              <CardContent className="flex flex-col gap-3">
                <KeyValueList
                  items={[
                    { label: "Leader", value: leader },
                    { label: "Operative", value: operative },
                    { label: "Today", value: today },
                  ]}
                />
                {note && <p className="text-muted-foreground">{note}</p>}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
          {/* DIVIDER Change history ------------------------- */}
          <SectionCard
            title="Change history"
            icon={Clock}
            action={
              <span className="text-muted-foreground">
                recorded automatically
              </span>
            }
          >
            <Timeline items={history} />
          </SectionCard>

          {/* DIVIDER Off today ------------------------- */}
          <SectionCard title="Off today" icon={TriangleAlert}>
            <div className="flex flex-col gap-3">
              {/* TODO: list the people marked off once their absences are recorded */}
              <ItemsList
                items={[
                  {
                    title: "No one marked off",
                    description:
                      "Use Change pairing when a leader or operative is off.",
                    icon: User,
                    tone: "warning",
                  },
                ]}
              />
              <p className="text-muted-foreground">
                A gang with a single person is allowed but flagged on the
                planning board.
              </p>
            </div>
          </SectionCard>
        </div>

        <p className="text-muted-foreground">
          Sample data for design review only.
        </p>
      </div>

      {/* DIVIDER Change pairing dialog ------------------------- */}
      <AppDialog
        open={isDialogOpen}
        onClose={handleClose}
        icon={ArrowLeftRight}
        size="lg"
        title="Change pairing"
        description="Use when someone is off."
        onSubmit={handleSubmit(handleSave)}
        footer={<Button type="submit">Save change</Button>}
      >
        <p className="text-muted-foreground">
          The change, who made it and why are recorded.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormSelectField
            control={control}
            name="gang"
            label="Gang"
            options={gangOptions}
          />

          <FormSelectField
            control={control}
            name="whoIsOff"
            label="Who is off"
            options={WHO_IS_OFF_OPTIONS.map((option) => ({
              value: option,
              label: option,
            }))}
          />

          <FormSelectField
            control={control}
            name="coverFrom"
            label="Cover from"
            options={COVER_OPTIONS.map((option) => ({
              value: option,
              label: option,
            }))}
          />

          <FormInputField control={control} name="dates" label="Dates" />

          <FormInputField
            control={control}
            name="reason"
            label="Reason"
            placeholder="e.g. Sick, annual leave"
            error={errors.reason?.message}
            fieldClassName="sm:col-span-2"
          />
        </div>
      </AppDialog>
    </PageFlexCol>
  );
};

export default PlanningGangsAndPairingsTab;
