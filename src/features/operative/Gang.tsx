// IMPORTS
import { Building2, Users } from "lucide-react";
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import GangMemberCoverDialog from "@/components/common/GangMemberCoverDialog";
import PageFlexCol from "@/components/common/PageFlexCol";
import StatusBadge from "@/components/common/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import OperativeGangMemberCard from "@/features/operative/OperativeGangMemberCard";
import { useGetGangDetails } from "@/hooks/gangHooks";
import { useGetMe } from "@/hooks/useAuthHook";
import type { GangAssignment } from "@/response-types/gangResponseType";

// The gang of the signed-in operative: a summary, then one tile per person. The gang's leader can set the cover of any member.
// CMP
const Gang = () => {
  // VARS
  const me = useGetMe().data?.data;
  const gangId = me?.gang?._id ?? "";
  const { data, isPending } = useGetGangDetails(gangId);
  const gang = data?.data.gang;
  const [selectedMember, setSelectedMember] = useState<GangAssignment | null>(
    null,
  );
  // NOTE: the API lets only the gang's own leader change a member's cover, not the person covering the leader
  const isLeader =
    Boolean(me) && gang?.gangLeader.userDetails?._id === me?.user._id;

  // FUNCTIONS

  // JSX
  if (gangId && isPending) return <AppLoader className="min-h-[60vh]" />;

  if (!gang) {
    return (
      <PageFlexCol>
        <AppAlert variant="danger" title="The gang could not be loaded" />
      </PageFlexCol>
    );
  }

  return (
    <PageFlexCol>
      <Card className="rounded-sm bg-white">
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">Gang {gang.gangCode}</h1>
            <p className="flex items-center gap-2 text-muted-foreground">
              <AppIcon icon={Building2} className="size-4" />
              {gang.companyDetails?.registeredBusinessName ?? "–"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              label={`${gang.totalMembers} working`}
              tone="neutral"
            />
            {gang.isUnderstaffed && (
              <StatusBadge label="Understaffed" tone="warning" />
            )}
            <StatusBadge
              label={gang.status === "active" ? "Active" : "Inactive"}
              tone={gang.status === "active" ? "success" : "danger"}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2">
        <AppIcon icon={Users} className="size-5" />
        <h2 className="text-lg font-bold">
          Crew ({gang.gangMembers.length + 1})
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <OperativeGangMemberCard assignment={gang.gangLeader} isLeader />
        {gang.gangMembers.map((member, index) => (
          <OperativeGangMemberCard
            // NOTE: userDetails is null for a deleted user, so the position is the fallback key
            key={member.userDetails?._id ?? index}
            assignment={member}
            isLeader={false}
            onChangeCover={
              isLeader ? () => setSelectedMember(member) : undefined
            }
          />
        ))}
      </div>

      {selectedMember && (
        <GangMemberCoverDialog
          gang={gang}
          member={selectedMember}
          open
          onClose={() => setSelectedMember(null)}
        />
      )}
    </PageFlexCol>
  );
};

export default Gang;
