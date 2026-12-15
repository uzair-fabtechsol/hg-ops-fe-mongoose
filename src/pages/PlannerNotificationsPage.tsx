import Notifications from "@/components/shared/Notifications";
import { NOTIFICATIONS } from "@/dummy-data/planner/notifications";

// CMP CMP CMP
const PlannerNotificationsPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Notifications
      entries={NOTIFICATIONS}
      description="Critical safety failures, material requests, variation and extra-work requests from the gang tablets, plus the Monday supplier invoice task."
    />
  );
};

export default PlannerNotificationsPage;
