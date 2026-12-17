// IMPORTS
import { PencilLine, UserRoundCheck } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppPageLoader from "@/components/common/AppPageLoader";
import FormSection from "@/components/common/FormSection";
import GangChangeHistory from "@/components/common/GangChangeHistory";
import GangMemberCoverDialog from "@/components/common/GangMemberCoverDialog";
import GangRoster from "@/components/common/GangRoster";
import GangUpdateDialog from "@/components/common/GangUpdateDialog";
import JobVisitsTable from "@/components/common/JobVisitsTable";
import KeyValueBoxes from "@/components/common/KeyValueBoxes";
import LeaderCoverDialog from "@/components/common/LeaderCoverDialog";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { GANG_TYPE_OPTIONS } from "@/constants/gang";
import { useGetGangDetails } from "@/hooks/gangHooks";
import type { GangDetailsProps } from "@/types/gang";
import type { GangAssignment } from "@/response-types/gangResponseType";
import { formatDate } from "@/utils/format";

// Everything about the gang whose ID is in the address
// CMP
const GangDetails = ({ showVisits = false }: GangDetailsProps) => {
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
        <FormSection number={1} title="Gang details">
          <KeyValueBoxes
            items={[
              { label: "Gang code", value: gang.gangCode },
              { label: "Type", value: typeLabel },
              { label: "People (leader included)", value: gang.totalMembers },
              { label: "Understaffed", value: isUnderstaffed ? "Yes" : "No" },
              { label: "Created", value: formatDate(gang.createdAt) },
              { label: "Last updated", value: formatDate(gang.updatedAt) },
            ]}
          />
        </FormSection>

        <FormSection number={2} title="Company">
          {companyDetails ? (
            <KeyValueBoxes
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
        </FormSection>

        <FormSection number={3} title={`Crew (${gang.gangMembers.length + 1})`}>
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
        </FormSection>

        {showVisits && (
          <FormSection number={4} title="Job visits">
            <JobVisitsTable gangId={gang._id} />
          </FormSection>
        )}

        <FormSection number={showVisits ? 5 : 4} title="Change history">
          <GangChangeHistory history={gang.gangMemberChangeHistoryDetails} />
        </FormSection>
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
