// IMPORTS
import {
  History,
  House,
  Info,
  PencilLine,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppPageLoader from "@/components/common/AppPageLoader";
import CardGrid from "@/components/common/CardGrid";
import GangChangeHistory from "@/components/common/GangChangeHistory";
import GangMemberCoverDialog from "@/components/common/GangMemberCoverDialog";
import GangRoster from "@/components/common/GangRoster";
import GangUpdateDialog from "@/components/common/GangUpdateDialog";
import KeyValueList from "@/components/common/KeyValueList";
import LeaderCoverDialog from "@/components/common/LeaderCoverDialog";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { GANG_TYPE_OPTIONS } from "@/constants/gang";
import { useGetGangDetails } from "@/hooks/gangHooks";
import type { GangAssignment } from "@/response-types/gangResponseType";
import { formatDate } from "@/utils/format";

// Everything about the gang whose ID is in the address
// CMP
const GangDetails = () => {
  // VARS
  const { id = "" } = useParams();
  const { data, isPending } = useGetGangDetails(id);
  const gang = data?.data.gang;
  const [isEditing, setIsEditing] = useState(false);
  const [isCoverOpen, setIsCoverOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<GangAssignment | null>(
    null,
  );

  // FUNCTIONS

  // JSX
  if (isPending) return <AppPageLoader />;

  if (!gang) {
    return (
      <PageFlexCol backButton>
        <AppAlert variant="danger" title="The gang could not be loaded" />
      </PageFlexCol>
    );
  }

  const { companyDetails, status, isUnderstaffed } = gang;
  const typeLabel =
    GANG_TYPE_OPTIONS.find(({ value }) => value === gang.type)?.label ??
    gang.type;

  return (
    <PageFlexCol backButton>
      <PageHeader
        pageHeading={`Gang ${gang.gangCode}`}
        pageDescription={companyDetails?.registeredBusinessName ?? "–"}
        pageHeaderRightSection={
          <div className="flex items-center gap-2">
            {isUnderstaffed && (
              <StatusBadge label="Understaffed" tone="warning" />
            )}
            <StatusBadge
              label={status === "active" ? "Active" : "Inactive"}
              tone={status === "active" ? "success" : "danger"}
            />
            <AppButton
              leftIcon={<AppIcon icon={PencilLine} inheritColor />}
              onClick={() => setIsEditing(true)}
            >
              Edit code and status
            </AppButton>
          </div>
        }
      />

      <div className="flex flex-col gap-4">
        <CardGrid columns={2}>
          <SectionCard title="Gang details" icon={Info}>
            <KeyValueList
              items={[
                { label: "Gang code", value: gang.gangCode },
                { label: "Type", value: typeLabel },
                { label: "People (leader included)", value: gang.totalMembers },
                { label: "Understaffed", value: isUnderstaffed ? "Yes" : "No" },
                { label: "Created", value: formatDate(gang.createdAt) },
                { label: "Last updated", value: formatDate(gang.updatedAt) },
              ]}
            />
          </SectionCard>

          <SectionCard title="Company" icon={House}>
            {companyDetails ? (
              <KeyValueList
                items={[
                  {
                    label: "Name",
                    value: companyDetails.registeredBusinessName,
                  },
                  {
                    label: "Company number",
                    value: companyDetails.companyNumber ?? "–",
                  },
                  {
                    label: "VAT number",
                    value: companyDetails.vatNumber ?? "–",
                  },
                  { label: "Email", value: companyDetails.email },
                  { label: "Phone", value: companyDetails.phone ?? "–" },
                  { label: "Address", value: companyDetails.fullAddress },
                ]}
              />
            ) : (
              <p className="text-muted-foreground">
                The company no longer exists
              </p>
            )}
          </SectionCard>
        </CardGrid>

        <SectionCard
          title={`Crew (${gang.gangMembers.length + 1})`}
          icon={UsersRound}
        >
          <GangRoster
            leader={gang.gangLeader}
            members={gang.gangMembers}
            showsCoverDetails
            leaderAction={
              <AppButton
                size="sm"
                leftIcon={<AppIcon icon={UserRoundCheck} inheritColor />}
                onClick={() => setIsCoverOpen(true)}
              >
                Leader cover
              </AppButton>
            }
            memberAction={(member) => (
              <AppButton
                size="sm"
                leftIcon={<AppIcon icon={UserRoundCheck} inheritColor />}
                onClick={() => setSelectedMember(member)}
              >
                Member cover
              </AppButton>
            )}
          />
        </SectionCard>

        <SectionCard title="Change history" icon={History}>
          <GangChangeHistory history={gang.gangMemberChangeHistoryDetails} />
        </SectionCard>
      </div>

      <GangUpdateDialog
        gang={gang}
        open={isEditing}
        onClose={() => setIsEditing(false)}
      />

      {isCoverOpen && (
        <LeaderCoverDialog
          gang={gang}
          open={isCoverOpen}
          onClose={() => setIsCoverOpen(false)}
        />
      )}

      {selectedMember && (
        <GangMemberCoverDialog
          gang={gang}
          member={selectedMember}
          open={!!selectedMember}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </PageFlexCol>
  );
};

export default GangDetails;
