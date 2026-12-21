// IMPORTS
import { UserRoundCheck } from "lucide-react";
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppPageLoader from "@/components/common/AppPageLoader";
import FormSection from "@/components/common/FormSection";
import GangMemberCoverDialog from "@/components/common/GangMemberCoverDialog";
import GangRoster from "@/components/common/GangRoster";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { useGetGangDetails } from "@/hooks/gangHooks";
import { useGetMe } from "@/hooks/useAuthHook";
import type { GangAssignment } from "@/response-types/gangResponseType";

// The crew of the signed-in operative's gang. The gang's leader can set the cover of any member.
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
  if (gangId && isPending) return <AppPageLoader />;

  if (!gang) {
    return (
      <PageFlexCol>
        <AppAlert variant="danger" title="The gang could not be loaded" />
      </PageFlexCol>
    );
  }

  return (
    <PageFlexCol>
      <PageHeader
        pageHeading={`Gang ${gang.gangCode}`}
        pageDescription={gang.companyDetails?.registeredBusinessName ?? "–"}
      />

      <FormSection number={1} title={`Crew (${gang.gangMembers.length + 1})`}>
        <GangRoster
          leader={gang.gangLeader}
          members={gang.gangMembers}
          showsCoverDetails
          memberAction={
            isLeader
              ? (member) => (
                  <AppButton
                    size="sm"
                    leftIcon={<AppIcon icon={UserRoundCheck} inheritColor />}
                    onClick={() => setSelectedMember(member)}
                  >
                    Member cover
                  </AppButton>
                )
              : undefined
          }
        />
      </FormSection>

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
