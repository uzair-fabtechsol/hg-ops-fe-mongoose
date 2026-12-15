// IMPORTS
import { Check, Receipt, Shield, type LucideIcon } from "lucide-react";
import { useState } from "react";

import KeyValueList from "@/components/common/KeyValueList";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import type { NotificationIcon, NotificationSetting } from "@/types/admin";

// TYPES
type NotificationCardProps = {
  notification: NotificationSetting;
};

// CONSTANTS
const ICONS: Record<NotificationIcon, LucideIcon> = {
  receipt: Receipt,
  check: Check,
  shield: Shield,
};

// One notification type with a switch to pause it, its recipients and timing, and the actions to edit or test it
// CMP CMP CMP
const NotificationCard = ({ notification }: NotificationCardProps) => {
  // VARS
  const { title, description, recipients, timing, icon } = notification;
  const Icon = ICONS[icon];
  const [isEnabled, setIsEnabled] = useState(true);

  // FUNCTIONS
  // TODO: save the change through the API once the backend is available
  const handleEnabledChange = (checked: boolean) => {
    setIsEnabled(checked);
    toast.add({
      type: "success",
      title: `${title} ${checked ? "enabled" : "paused"}. Audited.`,
    });
  };

  // TODO: send the test notification through the API once the backend is available
  const handleSendTest = () => {
    toast.add({ type: "success", title: "Test notification sent to you" });
  };

  // JSX JSX JSX
  return (
    <Card className="rounded-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 font-semibold">
          <span className="rounded-md bg-success-soft p-2.5 text-primary-light">
            <Icon className="size-4" />
          </span>
          {title}
        </CardTitle>
        <CardAction>
          <Switch
            checked={isEnabled}
            onCheckedChange={handleEnabledChange}
            aria-label={`${title} enabled`}
          />
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <p className="text-muted-foreground">{description}</p>

        <KeyValueList
          items={[
            { label: "Recipients", value: recipients },
            { label: "Timing", value: timing },
          ]}
        />

        <div className="flex gap-2">
          <Button variant="outline">Edit recipients</Button>
          <Button variant="outline" onClick={handleSendTest}>
            Send test
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationCard;
