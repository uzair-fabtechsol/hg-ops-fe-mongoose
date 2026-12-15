// IMPORTS
import { Plus, Users, UserCheck, UserX, ShieldCheck } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import { EMPTY_VALUE } from "@/constants/ui";
import { useGetUsersStatsOverview } from "@/hooks/useUserHook";

import UserDialog from "./UserDialog";
import UsersTable from "./UsersTable";

// CMP
const UsersAndRolesTab = () => {
  // VARS
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // The counts cover every user, so the table's search and filters do not change them
  const { data: statsResponse } = useGetUsersStatsOverview();
  const stats = statsResponse?.data;

  // FUNCTIONS
  const handleOpenDialog = () => setIsDialogOpen(true);
  const handleCloseDialog = () => setIsDialogOpen(false);

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Users & roles"
        pageDescription="Add users, set their account status and make scaffolding operatives inspectors."
        pageHeaderRightSection={
          <AppButton
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={handleOpenDialog}
          >
            Add user
          </AppButton>
        }
      />

      <CardGrid columns={4}>
        <StatCard
          label="Total users"
          value={stats?.totalUsers ?? EMPTY_VALUE}
          icon={Users}
          description="all roles"
        />
        <StatCard
          label="Active users"
          value={stats?.activeUsers ?? EMPTY_VALUE}
          icon={UserCheck}
          description="can sign in"
        />
        <StatCard
          label="Inactive users"
          value={stats?.inactiveUsers ?? EMPTY_VALUE}
          icon={UserX}
          description="cannot sign in"
        />
        <StatCard
          label="Inspectors"
          value={stats?.inspectors ?? EMPTY_VALUE}
          icon={ShieldCheck}
          description="active and inactive"
        />
      </CardGrid>

      <UsersTable />

      <UserDialog open={isDialogOpen} onClose={handleCloseDialog} />
    </PageFlexCol>
  );
};

export default UsersAndRolesTab;
