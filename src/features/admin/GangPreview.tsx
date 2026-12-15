// IMPORTS
import { ClipboardList, HardHat, UserCheck } from "lucide-react";

import KeyValueList from "@/components/common/KeyValueList";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import type { GangPreviewProps } from "@/types/admin";
import type { FormCardOption } from "@/types/ui";
import { getInitials } from "@/utils/format";

// HELPER FUNCTIONS
const renderPerson = ({ value, label, description }: FormCardOption) => (
  <Item key={value} variant="outline">
    <ItemMedia>
      <Avatar size="lg">
        <AvatarFallback className="bg-primary text-primary-foreground">
          {getInitials(label)}
        </AvatarFallback>
      </Avatar>
    </ItemMedia>
    <ItemContent>
      <ItemTitle className="font-semibold">{label}</ItemTitle>
      <ItemDescription>{description}</ItemDescription>
    </ItemContent>
  </Item>
);

// Everything chosen for a new gang, shown before it is created
// CMP
const GangPreview = ({
  gangCode,
  typeLabel,
  companyName,
  status,
  leader,
  operatives,
  peopleCount,
}: GangPreviewProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SectionCard
          title="Gang details"
          icon={ClipboardList}
          action={<StatusBadge {...status} />}
        >
          <KeyValueList
            items={[
              { label: "Gang code", value: gangCode },
              { label: "Type", value: typeLabel },
              { label: "Company", value: companyName },
              { label: "People (leader included)", value: peopleCount },
            ]}
          />
        </SectionCard>

        <SectionCard title="Gang leader" icon={UserCheck}>
          {leader ? (
            renderPerson(leader)
          ) : (
            <p className="text-muted-foreground">No leader chosen</p>
          )}
        </SectionCard>
      </div>

      <SectionCard title={`Operatives (${operatives.length})`} icon={HardHat}>
        {operatives.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {operatives.map(renderPerson)}
          </div>
        ) : (
          <p className="text-muted-foreground">No other operatives chosen</p>
        )}
      </SectionCard>
    </div>
  );
};

export default GangPreview;
