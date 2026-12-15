// IMPORTS
import { Bell } from "lucide-react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { NOTIFICATIONS } from "@/dummy-data/admin/notifications";

import NotificationCard from "./NotificationCard";
import NotificationSenderForm from "./NotificationSenderForm";

// CMP CMP CMP
const NotificationsTab = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Notification settings"
        pageDescription="HG-Ops sends only four notification types, to avoid notification overload. No others can be added."
      />

      <Alert variant="info">
        <Bell />
        <AlertDescription>
          <b>Fixed set.</b> You can change recipients and timing, or pause a
          type. You cannot create new notification types.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {NOTIFICATIONS.map((notification) => (
          <NotificationCard
            key={notification.title}
            notification={notification}
          />
        ))}
      </div>

      <NotificationSenderForm />
    </PageFlexCol>
  );
};

export default NotificationsTab;
