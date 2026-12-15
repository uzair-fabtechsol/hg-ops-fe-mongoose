import Notifications from "@/components/shared/Notifications";

// CMP CMP CMP
const AdminNotificationsPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Notifications
      entries={[]}
      description="Only four kinds of notification exist in HG-Ops: billing approval (directors), inspection reminders, RAMS critical failures and the Monday supplier invoice task."
      emptyState={{
        title: "No notifications",
        description:
          "Administrator has no automatic notifications. Work appears in your screens.",
      }}
    />
  );
};

export default AdminNotificationsPage;
