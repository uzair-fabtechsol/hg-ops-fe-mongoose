import Notifications from "@/components/shared/Notifications";
import { NOTIFICATIONS } from "@/dummy-data/director/notifications";

// CMP CMP CMP
const DirectorNotificationsPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Notifications
      entries={NOTIFICATIONS}
      description="Only four kinds of notification exist in HG-Ops."
      footnote="The Monday supplier invoice task goes to planners only."
    />
  );
};

export default DirectorNotificationsPage;
