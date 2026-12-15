// IMPORTS
import { Bell, BellOff } from "lucide-react";
import { useState } from "react";

import EmptyState from "@/components/common/EmptyState";
import ItemsList from "@/components/common/ItemsList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import type { NotificationEntry } from "@/types/shared";
import type { ItemsListItem } from "@/types/ui";

// TYPES
type NotificationsProps = {
  entries: NotificationEntry[];
  // Which kinds of notification this role receives
  description: string;
  // Short note under the list, for example which notifications other roles get
  footnote?: string;
  // Shown instead of the inbox when there are no entries, for roles that get no notifications
  emptyState?: { title: string; description: string };
};

// CONSTANTS
const UNREAD_BADGE = { label: "New", tone: "warning" } as const;

// HELPER FUNCTIONS
const toListItem = ({
  title,
  description,
  time,
  icon,
  tone,
  isUnread,
  action,
}: NotificationEntry): ItemsListItem => ({
  title,
  description,
  icon,
  tone,
  meta: time,
  action,
  badge: isUnread ? UNREAD_BADGE : undefined,
});

// Everything that needs the user's action, newest first
// CMP CMP CMP
const Notifications = ({
  entries,
  description,
  footnote,
  emptyState,
}: NotificationsProps) => {
  // VARS
  const [readIds, setReadIds] = useState<number[]>([]);
  const items = entries.map((entry) =>
    toListItem({
      ...entry,
      isUnread: entry.isUnread && !readIds.includes(entry.id),
    }),
  );
  const hasUnread = items.some(({ badge }) => badge);

  // FUNCTIONS
  // TODO: save the read state through the API once the backend is available
  const handleMarkAllRead = () => {
    setReadIds(entries.map(({ id }) => id));
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Notifications & actions"
        pageDescription={description}
        pageHeaderRightSection={
          <Button
            variant="outline"
            onClick={handleMarkAllRead}
            disabled={!hasUnread}
          >
            Mark all read
          </Button>
        }
      />

      {items.length === 0 && emptyState && (
        <EmptyState icon={BellOff} {...emptyState} />
      )}

      {(items.length > 0 || !emptyState) && (
        <SectionCard title="Inbox" icon={Bell}>
          <ItemsList items={items} />
        </SectionCard>
      )}

      {footnote && <p className="text-sm text-muted-foreground">{footnote}</p>}
    </PageFlexCol>
  );
};

export default Notifications;
