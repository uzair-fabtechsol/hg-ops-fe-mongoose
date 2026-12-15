// IMPORTS
import { LogOut, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import StatusBadge from "@/components/common/StatusBadge";
import AppLogo from "@/components/layout/AppLogo";
import { Button } from "@/components/ui/button";
import {
  WALLBOARD_REFRESH_SECONDS,
  WALLBOARD_STALE_AFTER_REFRESHES,
} from "@/constants/wallboard";
import { useLogout } from "@/hooks/useAuthHook";
import { formatClockTime } from "@/utils/date";

// TYPES
type WallboardHeaderProps = {
  // Shows the connection as lost, for design review. The real state comes from the data connection.
  isConnectionLost?: boolean;
  isLight: boolean;
  onToggleTheme: () => void;
};

// CONSTANTS
// How long ago the last update was when the connection is shown as lost
const LOST_CONNECTION_MS = 4 * 60 * 1000;

const REFRESH_MS = WALLBOARD_REFRESH_SECONDS * 1000;

// CMP
const WallboardHeader = ({
  isConnectionLost = false,
  isLight,
  onToggleTheme,
}: WallboardHeaderProps) => {
  // VARS
  const { mutate: signOut, isPending: isSigningOut } = useLogout();
  const [now, setNow] = useState(() => Date.now());
  const [lastUpdate, setLastUpdate] = useState(
    () => Date.now() - (isConnectionLost ? LOST_CONNECTION_MS : 0),
  );

  const secondsAgo = Math.max(0, Math.round((now - lastUpdate) / 1000));
  // Data is stale when several refreshes in a row did not arrive
  const isStale =
    secondsAgo * 1000 > REFRESH_MS * WALLBOARD_STALE_AFTER_REFRESHES;

  // The clock ticks every second. A refresh arrives every interval unless the connection is lost.
  useEffect(() => {
    const timer = setInterval(() => {
      const current = Date.now();

      setNow(current);

      // TODO: replace this simulated refresh with the real data connection
      if (!isConnectionLost && current - lastUpdate >= REFRESH_MS) {
        setLastUpdate(current);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isConnectionLost, lastUpdate]);

  // FUNCTIONS
  const handleSignOut = () => signOut();

  // JSX
  return (
    <header className="flex items-center gap-4">
      <AppLogo className="size-12" />

      <div>
        <h1 className="text-2xl leading-none font-extrabold">
          HG-OPS · Live operations
        </h1>
        <p className="mt-1 text-xs font-bold tracking-widest text-muted-foreground uppercase">
          Houston Group Roofing &amp; HG Scaffolding
        </p>
      </div>

      <div className="ml-auto flex items-center gap-6">
        {isStale ? (
          <StatusBadge
            label={`Waiting for data · last update ${secondsAgo}s ago`}
            tone="warning"
          />
        ) : (
          <StatusBadge
            label={`Live · updated ${secondsAgo < 5 ? "just now" : `${secondsAgo}s ago`}`}
            tone="success"
          />
        )}

        <Button
          variant="outline"
          size="icon"
          aria-label="Toggle theme"
          onClick={onToggleTheme}
        >
          {isLight ? <Moon /> : <Sun />}
        </Button>

        {/* The icon is passed as leftIcon, so the spinner replaces it while signing out */}
        <Button
          onClick={handleSignOut}
          loading={isSigningOut}
          leftIcon={<LogOut />}
          variant="outline"
          size="icon"
          aria-label="Sign out"
        />

        <div className="text-right">
          <p className="text-4xl leading-none font-extrabold tabular-nums">
            {formatClockTime(new Date(now), true)}
          </p>
          <p className="text-muted-foreground">
            {new Date(now).toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
      </div>
    </header>
  );
};

export default WallboardHeader;
