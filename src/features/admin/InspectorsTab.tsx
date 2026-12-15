// IMPORTS
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import { INSPECTOR_HIDDEN_COLUMNS, INSPECTOR_ROLES } from "@/constants/user";
import type { UserWithCompany } from "@/response-types/userResponseType";

import InspectorActionsMenu from "./InspectorActionsMenu";
import UsersTable from "./UsersTable";

// HELPER FUNCTIONS
// NOTE: the table keys its rows by position, so the key here stops one inspector's open dialog passing to another
const renderInspectorActionsMenu = (user: UserWithCompany) => (
  <InspectorActionsMenu key={user.id} user={user} />
);

// CMP
const InspectorsTab = () => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Inspectors"
        pageDescription="Scaffolding operatives who can sign inspections. Remove the status here."
      />

      <UsersTable
        title="Inspectors"
        onlyInspectors
        allowedRoles={INSPECTOR_ROLES}
        hiddenColumns={INSPECTOR_HIDDEN_COLUMNS}
        renderActions={renderInspectorActionsMenu}
      />
    </PageFlexCol>
  );
};

export default InspectorsTab;
