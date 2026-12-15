import Notifications from "@/components/shared/Notifications";
import { NOTIFICATIONS } from "@/dummy-data/controller/notifications";

// CMP CMP CMP
const ControllerNotificationsPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Notifications
      entries={NOTIFICATIONS}
      description="What needs you: inspection reports to review, safety failures and material requests from the scaffold tablet, handovers, and variations the client has approved."
    />
  );
};

export default ControllerNotificationsPage;
