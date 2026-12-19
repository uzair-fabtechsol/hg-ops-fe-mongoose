// IMPORTS
import { useEffect, useState } from "react";

import ClockPanel from "@/components/common/ClockPanel";
import PageFlexCol from "@/components/common/PageFlexCol";
import { toast } from "@/components/ui/toast";
import { CLOCK_USER, TODAY_LABEL } from "@/dummy-data/operative/clock";
import { useGetMe } from "@/hooks/useAuthHook";

import OperativeGangMembers from "./OperativeGangMembers";

// CMP
const Clock = () => {
  // VARS
  const [now, setNow] = useState(() => new Date());
  const [clockedInAt, setClockedInAt] = useState<Date | null>(null);
  const [clockedOutAt, setClockedOutAt] = useState<Date | null>(null);
  const gangId = useGetMe().data?.data.gang?._id;

  // The clock ticks every second
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);

    return () => clearInterval(timer);
  }, []);

  // FUNCTIONS
  // TODO: record the clock times through the API once the backend is available
  const handleClockIn = () => {
    setClockedInAt(new Date());
    toast.add({ type: "success", title: `Clocked in. Thanks ${CLOCK_USER}.` });
  };

  const handleClockOut = () => {
    setClockedOutAt(new Date());
    toast.add({ type: "success", title: "Clocked out." });
  };

  // JSX
  return (
    <PageFlexCol>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <ClockPanel
          headline={`${TODAY_LABEL} · ${CLOCK_USER}`}
          now={now}
          clockedInAt={clockedInAt}
          clockedOutAt={clockedOutAt}
          onClockIn={handleClockIn}
          onClockOut={handleClockOut}
        />
        <OperativeGangMembers gangId={gangId} />
      </div>
    </PageFlexCol>
  );
};

export default Clock;
