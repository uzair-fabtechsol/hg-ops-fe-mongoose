// IMPORTS
import { CalendarIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// TYPES
type AppDatePickerProps = {
  id: string;
  label: string;
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  placeholder?: string;
};

// CONSTANTS
const DEFAULT_PLACEHOLDER = "Pick a date";

// Labelled date field that opens a calendar in a popover and closes it after a day is picked
// CMP CMP CMP
const AppDatePicker = ({
  id,
  label,
  value,
  onChange,
  placeholder = DEFAULT_PLACEHOLDER,
}: AppDatePickerProps) => {
  // VARS
  const [isOpen, setIsOpen] = useState(false);

  // FUNCTIONS
  const handleSelect = (date: Date | undefined) => {
    onChange(date);
    setIsOpen(false);
  };

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              variant="outline"
              leftIcon={<CalendarIcon />}
              className={cn(
                "w-48 justify-start font-normal",
                !value && "text-muted-foreground",
              )}
            />
          }
        >
          {value
            ? value.toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : placeholder}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            selected={value}
            onSelect={handleSelect}
            defaultMonth={value}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default AppDatePicker;
