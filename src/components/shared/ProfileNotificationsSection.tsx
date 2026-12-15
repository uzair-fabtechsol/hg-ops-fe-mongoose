// IMPORTS
import { Mail } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import { Switch } from "@/components/ui/switch";
import type { ProfileData } from "@/types/shared";

// TYPES
type ProfileNotificationsSectionProps = {
  notice: NonNullable<ProfileData["fixedNotification"]>;
};

// The email the user always receives. It is shown as on and cannot be switched off.
// CMP CMP CMP
const ProfileNotificationsSection = ({
  notice,
}: ProfileNotificationsSectionProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <SectionCard title="Email notifications" icon={Mail}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <b className="block">{notice.title}</b>
          <span className="text-sm text-muted-foreground">
            {notice.description}
          </span>
        </div>

        <Switch checked disabled aria-label={`${notice.title} is on`} />
      </div>
    </SectionCard>
  );
};

export default ProfileNotificationsSection;
