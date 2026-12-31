// IMPORTS
import { CalendarIcon } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { DATE_PICKER_PLACEHOLDER } from "@/constants/ui";
import { cn } from "@/lib/utils";
import type { AppDatePickerProps } from "@/types/ui";

// Labelled date field that opens a calendar in a popover and closes it after a day is picked
// CMP
const AppDatePicker = ({
  id,
  label,
  value,
  onChange,
  placeholder = DATE_PICKER_PLACEHOLDER,
  minDate,
  maxDate,
}: AppDatePickerProps) => {
  // VARS
  const [isOpen, setIsOpen] = useState(false);
  // The days that cannot be picked
  const disabledDays = [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
  ];

  // FUNCTIONS
  const handleSelect = (date: Date | undefined) => {
    onChange(date);
    setIsOpen(false);
  };

  // JSX
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          render={
            <AppButton
              id={id}
              variant="outline"
              leftIcon={<AppIcon icon={CalendarIcon} inheritColor />}
              // White in light mode, like the other filters
              className={cn(
                "w-48 justify-start bg-card font-normal",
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
            disabled={disabledDays}
          />
          {value && (
            <AppButton variant="ghost" onClick={() => handleSelect(undefined)}>
              Clear date
            </AppButton>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default AppDatePicker;
