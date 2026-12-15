// IMPORTS
import { CalendarX } from "lucide-react";
import { useSearchParams } from "react-router";

import EmptyState from "@/components/common/EmptyState";
import { useThemeToggle } from "@/hooks/useThemeToggle";

import WallboardDailyProgress from "./WallboardDailyProgress";
import WallboardHeader from "./WallboardHeader";
import WallboardPriorityAlerts from "./WallboardPriorityAlerts";
import WallboardRoofingTeams from "./WallboardRoofingTeams";
import WallboardScaffoldingTeams from "./WallboardScaffoldingTeams";
import WallboardSummaryTiles from "./WallboardSummaryTiles";

// NOTE: read only office TV screen. No pay or financial information is shown here.
// CMP
const Wallboard = () => {
  // VARS
  // NOTE: ?state=empty and ?state=lost show the states without jobs and without a connection, for design review
  const [searchParams] = useSearchParams();
  const state = searchParams.get("state");
  const isEmpty = state === "empty";
  // NOTE: the wallboard starts light, because that is how the office TV was designed. A saved choice wins.
  const { isLight, toggleTheme } = useThemeToggle(true);

  // FUNCTIONS

  // JSX
  return (
    <div className="flex min-h-screen flex-col gap-4 bg-background p-6 text-foreground">
      <WallboardHeader
        isConnectionLost={state === "lost"}
        isLight={isLight}
        onToggleTheme={toggleTheme}
      />

      {isEmpty && (
        <EmptyState
          icon={CalendarX}
          title="No jobs today"
          description="Jobs, gangs and scaffold activity appear here as soon as the planners and the Controller schedule work."
        />
      )}

      {!isEmpty && (
        <>
          <WallboardSummaryTiles />

          <div className="grid flex-1 grid-cols-1 gap-4 xl:grid-cols-[1.32fr_1fr_1fr]">
            <WallboardRoofingTeams />
            <div className="flex flex-col gap-4">
              <WallboardScaffoldingTeams />
              <WallboardDailyProgress />
            </div>
            <WallboardPriorityAlerts />
          </div>
        </>
      )}

      <p className="text-xs text-muted-foreground">
        Read only · updates automatically · no pay or financial information is
        shown
      </p>
    </div>
  );
};

export default Wallboard;
