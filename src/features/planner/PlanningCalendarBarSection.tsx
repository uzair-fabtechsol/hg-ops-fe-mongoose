// IMPORTS
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { PlanningRange } from "@/types/planner";
import { formatRangeLabel, getToday, isSameWeek, stepDate } from "@/utils/date";

// TYPES
type PlanningCalendarBarSectionProps = {
  range: PlanningRange;
  date: Date;
  onDateChange: (date: Date) => void;
};

// CMP CMP CMP
const PlanningCalendarBarSection = ({
  range,
  date,
  onDateChange,
}: PlanningCalendarBarSectionProps) => {
  // VARS
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const today = getToday();
  const isThisWeek = range === "week" && isSameWeek(date, today);
  const label = `${formatRangeLabel(date, range)}${isThisWeek ? "  ·  this week" : ""}`;

  // FUNCTIONS
  const handleStep = (direction: 1 | -1) =>
    onDateChange(stepDate(date, range, direction));

  const handlePick = (picked: Date | undefined) => {
    // Clicking the selected day again clears it, so keep the current date
    if (!picked) return;

    onDateChange(picked);
    setIsPickerOpen(false);
  };

  // JSX JSX JSX
  return (
    <Card className="rounded-lg">
      <CardContent className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          aria-label="Previous"
          onClick={() => handleStep(-1)}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Next"
          onClick={() => handleStep(1)}
        >
          <ChevronRight />
        </Button>

        <span className="min-w-52 text-base font-bold">{label}</span>

        <Button variant="outline" onClick={() => onDateChange(today)}>
          Today
        </Button>

        <div className="ml-auto flex items-center gap-3">
          <span className="text-muted-foreground">
            Schedule any weekday weeks ahead
          </span>
          <Popover open={isPickerOpen} onOpenChange={setIsPickerOpen}>
            <PopoverTrigger
              render={
                <Button variant="outline" leftIcon={<CalendarIcon />}>
                  Pick a date
                </Button>
              }
            />
            <PopoverContent align="end" className="w-auto p-0">
              <Calendar
                mode="single"
                selected={date}
                defaultMonth={date}
                onSelect={handlePick}
                // The planner works Monday to Friday only
                disabled={{ dayOfWeek: [0, 6] }}
              />
            </PopoverContent>
          </Popover>
        </div>
      </CardContent>
    </Card>
  );
};

export default PlanningCalendarBarSection;
