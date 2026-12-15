// IMPORTS
import { ScrollText } from "lucide-react";

import EmptyState from "@/components/common/EmptyState";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import Timeline from "@/components/common/Timeline";
import { Button } from "@/components/ui/button";
import { AUDIT_ENTRIES } from "@/dummy-data/admin/auditLog";
import type { TimelineItem } from "@/types/ui";
import { formatShortDate } from "@/utils/date";

// CONSTANTS
// Only the latest actions are shown, the full list is in the audit log
const LATEST_COUNT = 40;

// CMP CMP CMP
const AuditHistory = () => {
  // VARS
  const items: TimelineItem[] = AUDIT_ENTRIES.slice(0, LATEST_COUNT).map(
    ({ date, time, actor, action, record, change }) => ({
      title: `${action} · ${record}`,
      description: `${actor} · ${formatShortDate(date)} ${time} · ${change}`,
    }),
  );

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading="Audit history"
        pageDescription="Latest actions recorded in HG-Ops."
        pageHeaderRightSection={
          <Button
            to="/admin/data-and-audit?tab=audit-log"
            variant="outline"
            leftIcon={<ScrollText />}
          >
            Full audit log
          </Button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="Nothing recorded yet"
          description="Changes made in Admin, Accounts, Planner and Controller screens appear here."
        />
      ) : (
        <SectionCard title="Timeline" icon={ScrollText}>
          <Timeline items={items} />
        </SectionCard>
      )}
    </PageFlexCol>
  );
};

export default AuditHistory;
