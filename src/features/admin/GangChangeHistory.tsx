// IMPORTS
import Timeline from "@/components/common/Timeline";
import type { GangMemberChangeHistory } from "@/response-types/gangResponseType";
import type { GangChangeHistoryProps } from "@/types/admin";
import type { TimelineItem } from "@/types/ui";
import { formatDate, formatUtcDate } from "@/utils/format";

// HELPER FUNCTIONS
// One recorded change as a timeline event: who it is about, why, for how long and who saved it
const toTimelineItem = ({
  kind,
  position,
  startDate,
  endDate,
  reason,
  createdAt,
  fromUserDetails,
  toUserDetails,
  changedByUserDetails,
}: GangMemberChangeHistory): TimelineItem => {
  const role = position === "lead" ? "Leader" : "Member";
  const from = fromUserDetails?.fullName ?? "Empty position";
  const to = toUserDetails?.fullName ?? "nobody";
  // NOTE: null when the user who saved the change no longer exists
  const savedBy = changedByUserDetails?.fullName ?? "a deleted user";

  const headings: Record<
    GangMemberChangeHistory["kind"],
    Pick<TimelineItem, "title" | "tone">
  > = {
    permanent: {
      title: `${role} changed: ${from} to ${to}`,
      tone: "neutral",
    },
    temporaryCover: {
      title: `${role} ${from} covered by ${to}`,
      tone: "warning",
    },
    uncoveredAbsence: {
      title: `${role} ${from} absent, not covered`,
      tone: "danger",
    },
  };
  const { title, tone } = headings[kind];

  // A permanent change has no end, so only a cover or an absence runs until further notice
  const until = endDate
    ? `to ${formatUtcDate(endDate)}`
    : kind !== "permanent" && "until further notice";
  const period = [`From ${formatUtcDate(startDate)}`, until]
    .filter(Boolean)
    .join(" ");

  return {
    title,
    tone,
    description: [
      reason,
      period,
      `Saved by ${savedBy} on ${formatDate(createdAt)}`,
    ]
      .filter(Boolean)
      .join(" · "),
  };
};

// The covers and absences of a gang, newest first, as the API sends them
// CMP
const GangChangeHistory = ({ history }: GangChangeHistoryProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  if (history.length === 0) {
    return (
      <p className="text-muted-foreground">
        No covers or absences have been recorded
      </p>
    );
  }

  return <Timeline items={history.map(toTimelineItem)} />;
};

export default GangChangeHistory;
