// IMPORTS
import {
  AlarmClock,
  CalendarClock,
  Layers,
  Radio,
  UserRoundX,
  type LucideIcon,
} from "lucide-react";

import CardGrid from "@/components/common/CardGrid";
import StatCard from "@/components/common/StatCard";
import { WALLBOARD_SUMMARY } from "@/dummy-data/wallboard/wallboard";
import type { WallboardSummary } from "@/types/wallboard";

// CONSTANTS
const SUMMARY_ICONS: Record<WallboardSummary["icon"], LucideIcon> = {
  live: Radio,
  scheduled: CalendarClock,
  unallocated: UserRoundX,
  backlog: Layers,
  overdue: AlarmClock,
};

// CMP CMP CMP
const WallboardSummaryTiles = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <CardGrid columns={5}>
      {WALLBOARD_SUMMARY.map(({ icon, ...tile }) => (
        <StatCard key={tile.label} {...tile} icon={SUMMARY_ICONS[icon]} />
      ))}
    </CardGrid>
  );
};

export default WallboardSummaryTiles;
