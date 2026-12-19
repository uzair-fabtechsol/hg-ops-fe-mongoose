// IMPORTS
import { Users } from "lucide-react";

import AppLoader from "@/components/common/AppLoader";
import GangRoster from "@/components/common/GangRoster";
import SectionCard from "@/components/common/SectionCard";
import { useGetGangDetails } from "@/hooks/gangHooks";
import type { OperativeGangMembersProps } from "@/types/operative";

// The people of the gang the session acts for, the leader first
// CMP
const OperativeGangMembers = ({ gangId }: OperativeGangMembersProps) => {
  // VARS
  const { data, isPending } = useGetGangDetails(gangId ?? "");
  const gang = data?.data.gang;

  // FUNCTIONS

  // JSX
  return (
    <SectionCard
      title={gang ? `Gang ${gang.gangCode} members` : "Gang members"}
      icon={Users}
    >
      {gangId && isPending && <AppLoader />}
      {!gangId && (
        <p className="text-muted-foreground">This session has no gang.</p>
      )}
      {gang && (
        <GangRoster
          leader={gang.gangLeader}
          members={gang.gangMembers}
          showsCoverDetails
        />
      )}
    </SectionCard>
  );
};

export default OperativeGangMembers;
