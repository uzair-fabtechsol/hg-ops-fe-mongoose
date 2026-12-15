// IMPORTS
import { Search } from "lucide-react";
import { useId, useState, useEffectEvent, useEffect } from "react";

import AppIcon from "@/components/common/AppIcon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEARCH_DELAY_MS } from "@/constants/ui";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/lib/utils";
import type { AppSearchBarProps } from "@/types/ui";

// Search field with a search icon on the left. The icon always follows the text size.
// CMP
const AppSearchBar = ({
  placeholder,
  onChange,
  className,
}: AppSearchBarProps) => {
  // VARS
  const id = useId();
  // What is in the box. It follows every key, while onChange waits.
  const [text, setText] = useState("");
  const search = useDebouncedValue(text.trim(), SEARCH_DELAY_MS);

  // NOTE: an effect event, so only a new search runs this, not a new onChange function on every render
  const passSearchOn = useEffectEvent((value: string) => onChange(value));

  useEffect(() => {
    passSearchOn(search);
  }, [search]);

  // FUNCTIONS

  // JSX
  return (
    // Spaced like AppFilter, so the two line up
    <div className={cn("flex w-full max-w-100 flex-col gap-1.5", className)}>
      <Label htmlFor={id}>Search</Label>
      <Input
        id={id}
        type="search"
        leftIcon={<AppIcon icon={Search} />}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        // White in light mode. Dark mode keeps the input's own background.
        className="bg-card"
      />
    </div>
  );
};

export default AppSearchBar;
