// IMPORTS
import StatusBadge from "@/components/common/StatusBadge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FULL_DAY_HOURS, FULL_WEEK_HOURS } from "@/constants/planner";
import { BOARD_GANGS, BOARD_JOBS } from "@/dummy-data/planner/boardJobs";
import { cn } from "@/lib/utils";
import type {
  BoardGang,
  BoardJob,
  PlanningGroupBy,
  PlanningRange,
} from "@/types/planner";
import { formatDayLabel, getToday, getWeekDays, isSameDay } from "@/utils/date";

import ScheduleBoardJobCard from "./ScheduleBoardJobCard";

// TYPES
type ScheduleBoardGridProps = {
  date: Date;
  range: PlanningRange;
  groupBy: PlanningGroupBy;
  onJobSelect: (job: BoardJob) => void;
};

type BoardRow = {
  gang: BoardGang;
  gangIndex: number;
  person: { name: string; role: "Leader" | "Operative" } | null;
};

// HELPER FUNCTIONS
const sumHours = (hours: number[]) =>
  hours.reduce((total, value) => total + value, 0);

const getMeterTone = (weekHours: number) => {
  if (weekHours > FULL_WEEK_HOURS) return "danger";
  if (weekHours >= FULL_WEEK_HOURS * 0.9) return "warning";
  return "default";
};

// CMP CMP CMP
const ScheduleBoardGrid = ({
  date,
  range,
  groupBy,
  onJobSelect,
}: ScheduleBoardGridProps) => {
  // VARS
  const today = getToday();
  const weekDays = getWeekDays(date);
  const selectedDayIndex = weekDays.findIndex((day) => isSameDay(day, date));
  const days = range === "day" ? [date] : weekDays;
  const dayIndices =
    range === "day"
      ? [Math.max(selectedDayIndex, 0)]
      : weekDays.map((_, index) => index);
  const rows = BOARD_GANGS.flatMap<BoardRow>((gang, gangIndex) => {
    if (groupBy === "gang") return [{ gang, gangIndex, person: null }];

    return [
      { gang, gangIndex, person: { name: gang.leader, role: "Leader" } },
      { gang, gangIndex, person: { name: gang.operative, role: "Operative" } },
    ];
  });

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Card className="rounded-lg py-0">
      <Table className={cn(range !== "day" && "min-w-[780px]")}>
        <TableHeader>
          <TableRow>
            <TableHead className={cn(range === "day" ? "w-40" : "w-36")}>
              {groupBy === "gang" ? "Gang" : "Person"}
            </TableHead>
            {days.map((day) => {
              const isToday = isSameDay(day, today);

              return (
                <TableHead
                  key={day.toISOString()}
                  className={cn("text-center", isToday && "text-primary-light")}
                >
                  {formatDayLabel(day)}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {isToday ? "Today" : day < today ? "Done" : " "}
                  </span>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>

        <TableBody>
          {rows.map(({ gang, gangIndex, person }) => {
            const { name, leader, operative } = gang;
            const gangJobs = BOARD_JOBS.filter(
              ({ gang }) => gang === gangIndex,
            );
            const weekHours = sumHours(gangJobs.map(({ hours }) => hours));
            const blockedCount = gangJobs.filter(
              ({ state }) => state === "blocked",
            ).length;

            return (
              <TableRow key={person ? `${name}-${person.role}` : name}>
                <TableCell className="align-top">
                  <div className="flex flex-col gap-1">
                    {person ? (
                      <>
                        <span className="font-bold">{person.name}</span>
                        <span className="text-muted-foreground">
                          {person.role} · {name}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-lg font-bold">{name}</span>
                        <span className="text-muted-foreground">
                          {leader} / {operative}
                        </span>
                      </>
                    )}
                    <Progress
                      value={Math.min(100, (weekHours / FULL_WEEK_HOURS) * 100)}
                      tone={getMeterTone(weekHours)}
                    />
                    <span className="text-xs text-muted-foreground">
                      {weekHours} h of {FULL_WEEK_HOURS} h this week
                    </span>
                    {blockedCount > 0 && (
                      <StatusBadge
                        label={`${blockedCount} blocked`}
                        tone="danger"
                      />
                    )}
                  </div>
                </TableCell>

                {days.map((day, columnIndex) => {
                  const dayIndex = dayIndices[columnIndex];
                  const cellJobs = gangJobs.filter(
                    ({ day: jobDay }) => jobDay === dayIndex,
                  );
                  const cellHours = sumHours(
                    cellJobs.map(({ hours }) => hours),
                  );
                  const isOver = cellHours > FULL_DAY_HOURS;

                  return (
                    <TableCell
                      key={day.toISOString()}
                      className={cn(
                        "h-28 border-l align-top whitespace-normal",
                        range === "day" ? "min-w-0" : "min-w-32",
                        isOver && "bg-warning-soft",
                      )}
                    >
                      <div className="flex flex-col gap-1.5">
                        {cellJobs.map((job) => (
                          <ScheduleBoardJobCard
                            key={job.id}
                            job={job}
                            onSelect={onJobSelect}
                          />
                        ))}
                        {cellHours > 0 && (
                          <span
                            className={cn(
                              "text-right text-xs font-semibold text-muted-foreground",
                              isOver && "text-warning",
                            )}
                          >
                            {cellHours} h{isOver && " · over a full day"}
                          </span>
                        )}
                      </div>
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
};

export default ScheduleBoardGrid;
