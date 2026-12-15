// IMPORTS
import { Clock } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import Timeline from "@/components/common/Timeline";
import { RATE_CHANGE_TONES } from "@/constants/user";
import type { UserHourlyRateHistory } from "@/response-types/userResponseType";
import type { RateHistoryCardProps } from "@/types/admin";
import type { TimelineItem } from "@/types/ui";
import { getUtcToday } from "@/utils/date";
import {
  formatExactMoney,
  penceToPounds,
  camelToTitleCase,
  formatUtcDate,
  formatDate,
} from "@/utils/format";

// HELPER FUNCTIONS
const formatRate = (pence: number) => formatExactMoney(penceToPounds(pence));

const toTimelineItem = ({
  fromRateInPence,
  toRateInPence,
  changeType,
  changedByUserDetails,
  changedAt,
  effectiveDate,
  reason,
}: UserHourlyRateHistory): TimelineItem => {
  // The day the rate applies from has not come yet
  const isScheduled = effectiveDate.slice(0, 10) > getUtcToday();
  const change =
    fromRateInPence === null
      ? camelToTitleCase(changeType)
      : `${camelToTitleCase(changeType)} from ${formatRate(fromRateInPence)}`;

  return {
    title: `${formatRate(toRateInPence)} / hr · ${change}${isScheduled ? " (scheduled)" : ""}`,
    description: [
      `Effective ${formatUtcDate(effectiveDate)}`,
      `Saved ${formatDate(changedAt)} by ${changedByUserDetails?.fullName ?? "a deleted user"}`,
      reason,
    ]
      .filter(Boolean)
      .join(" · "),
    tone: RATE_CHANGE_TONES[changeType],
  };
};

// Every change of one user's hourly rate, the oldest first
// CMP
const RateHistoryCard = ({ user }: RateHistoryCardProps) => {
  // VARS
  const { fullName, hourlyRateHistory } = user;
  // NOTE: kept in the order the API sends, which is the oldest first
  const items = hourlyRateHistory.map(toTimelineItem);

  // FUNCTIONS

  // JSX
  return (
    <SectionCard title={`Rate history · ${fullName}`} icon={Clock}>
      {items.length === 0 ? (
        <p className="text-muted-foreground">
          No rate has been recorded for this user.
        </p>
      ) : (
        <Timeline items={items} />
      )}
    </SectionCard>
  );
};

export default RateHistoryCard;
