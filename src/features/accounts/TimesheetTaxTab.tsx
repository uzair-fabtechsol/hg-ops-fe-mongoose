// IMPORTS
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import { toast } from "@/components/ui/toast";
import { CIS_WEEKS } from "@/dummy-data/accounts/cisWeeks";
import type { CisWeek } from "@/types/accounts";

import CisWeekPanel from "./CisWeekPanel";

// TYPES
type TimesheetTaxTabProps = {
  // Names of the operatives whose CIS was applied, for each week
  applied: Record<string, Set<string>>;
  // A name applies CIS to that operative, null applies it to all verified ones
  onApply: (week: CisWeek, name: string | null) => void;
};

// CMP CMP CMP
const TimesheetTaxTab = ({ applied, onApply }: TimesheetTaxTabProps) => {
  // VARS
  const [selectedWeek, setSelectedWeek] = useState(CIS_WEEKS[0].weekEnding);

  const currentWeek = CIS_WEEKS.find(
    ({ weekEnding }) => weekEnding === selectedWeek,
  );

  // FUNCTIONS
  // TODO: save the applied CIS deductions through the API once the backend is available
  const handleApply = (week: CisWeek, name: string | null) => {
    onApply(week, name);
    toast.add({
      type: "success",
      title:
        name === null ? "CIS applied to all verified lines" : "CIS applied",
    });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="CIS deductions"
        pageDescription="Apply verified CIS deductions to approved weekly timesheets. Payment happens outside HG-Ops."
        pageHeaderRightSection={null}
      />


      <SegmentedToggle
        options={CIS_WEEKS.map(({ weekEnding, isLocked }) => ({
          value: weekEnding,
          label: `Week ending ${weekEnding}${isLocked ? " (locked)" : " (so far)"}`,
        }))}
        value={selectedWeek}
        onChange={setSelectedWeek}
        ariaLabel="Select CIS week"
      />

      {currentWeek && (
        <CisWeekPanel
          week={currentWeek}
          appliedNames={applied[currentWeek.weekEnding] ?? new Set()}
          onApply={(name) => handleApply(currentWeek, name)}
        />
      )}
    </PageFlexCol>
  );
};

export default TimesheetTaxTab;
