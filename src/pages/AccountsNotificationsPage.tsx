import Notifications from "@/components/shared/Notifications";
import { NOTIFICATIONS } from "@/dummy-data/accounts/notifications";

// CMP CMP CMP
const AccountsNotificationsPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Notifications
      entries={NOTIFICATIONS}
      description="What needs Accounts: jobs verified by the planner, planner answers to your queries, approved scaffold batches and supplier credit notes."
    />
  );
};

export default AccountsNotificationsPage;
