// IMPORTS
import { useEffect, useEffectEvent, useId, useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEARCH_DELAY_MS } from "@/constants/ui";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { AppNumberFilterProps } from "@/types/ui";

// A labelled filter for a typed whole number of 1 or more. The box accepts digits only.
// CMP
const AppNumberFilter = ({
  label,
  placeholder,
  onChange,
}: AppNumberFilterProps) => {
  // VARS
  const id = useId();
  // What is in the box. It follows every key, while onChange waits.
  const [text, setText] = useState("");
  const typed = useDebouncedValue(text, SEARCH_DELAY_MS);

  // NOTE: an effect event, so only a new number runs this, not a new onChange function on every render
  const passNumberOn = useEffectEvent((value: string) =>
    onChange(value ? Number(value) : undefined),
  );

  useEffect(() => {
    passNumberOn(typed);
  }, [typed]);

  // FUNCTIONS
  // Leading zeros go too, so the box never holds 0
  const handleTextChange = (value: string) =>
    setText(value.replace(/\D/g, "").replace(/^0+/, ""));

  // JSX
  return (
    // Spaced like AppFilter, so the two line up
    <div className="flex w-48 flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        inputMode="numeric"
        // NOTE: 9 digits stay inside the 32-bit integer the API takes
        maxLength={9}
        value={text}
        onChange={(event) => handleTextChange(event.target.value)}
        placeholder={placeholder}
        // White in light mode. Dark mode keeps the input's own background.
        className="bg-card"
      />
    </div>
  );
};

export default AppNumberFilter;
