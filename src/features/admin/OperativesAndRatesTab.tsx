// IMPORTS
import { Shield } from "lucide-react";
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { OPERATIVE_ROLES, OPERATIVE_HIDDEN_COLUMNS } from "@/constants/user";
import type { UserWithCompany } from "@/response-types/userResponseType";

import OperativeActionsMenu from "./OperativeActionsMenu";
import RateHistoryCard from "./RateHistoryCard";
import UsersTable from "./UsersTable";

// HELPER FUNCTIONS
const renderRateHistory = (user: UserWithCompany) => (
  <RateHistoryCard user={user} />
);

// CMP
const OperativesAndRatesTab = () => {
  // VARS
  // The user whose history was asked for. Until then the table shows the first one's.
  const [historyUserId, setHistoryUserId] = useState<string>();

  // FUNCTIONS
  // NOTE: the table keys its rows by position, so the key here stops one user's open dialog passing to another
  const renderRowActions = (user: UserWithCompany) => (
    <OperativeActionsMenu
      key={user.id}
      user={user}
      onShowHistory={() => setHistoryUserId(user.id)}
    />
  );

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Operatives & hourly rates"
        pageDescription="Update each operative's hourly rate and see its history."
      />

      <AppAlert
        variant="warning"
        icon={Shield}
        title="Restricted pay data"
        description="Pay data is shown here and on planner timesheets only. It never appears on operative, scaffolding or wallboard screens."
      />

      <UsersTable
        allowedRoles={OPERATIVE_ROLES}
        renderActions={renderRowActions}
        selectedUserId={historyUserId}
        renderSelectedUser={renderRateHistory}
        hiddenColumns={OPERATIVE_HIDDEN_COLUMNS}
      />
    </PageFlexCol>
  );
};

export default OperativesAndRatesTab;
