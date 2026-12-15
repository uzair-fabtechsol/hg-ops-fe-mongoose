// IMPORTS
import { useId } from "react";

import ServerSearchSelect from "@/components/common/ServerSearchSelect";
import { Label } from "@/components/ui/label";
import type { AppSearchFilterProps } from "@/types/ui";

// An AppFilter for a long list: a labelled dropdown filter with a search box and pages. The screen shows each itemLabel, and the app gets the chosen itemValue.
// NOTE: the server searches and pages. The component that uses this fetches the items.
// CMP
const AppSearchFilter = ({ label, ...dropdownProps }: AppSearchFilterProps) => {
  // VARS
  const id = useId();

  // FUNCTIONS

  // JSX
  return (
    // Wider than AppFilter, so the page controls fit in the menu
    <div className="flex w-72 flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <ServerSearchSelect
        {...dropdownProps}
        id={id}
        // Looks like the AppFilter select
        triggerClassName="border-input bg-card hover:bg-card aria-expanded:bg-card"
      />
    </div>
  );
};

export default AppSearchFilter;
