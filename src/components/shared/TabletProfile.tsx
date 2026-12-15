// IMPORTS
import { LogOut, User } from "lucide-react";

import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/useAuthHook";
import type { TabletProfileData } from "@/types/shared";
import { getInitials } from "@/utils/format";

// TYPES
type TabletProfileProps = {
  profile: TabletProfileData;
};

// Own details of a tablet user: who they are, their employee ID, and a way to sign out
// CMP CMP CMP
const TabletProfile = ({ profile }: TabletProfileProps) => {
  // VARS
  const { name, subtitle, employeeId, language } = profile;
  const { mutate: signOut, isPending: isSigningOut } = useLogout();

  // FUNCTIONS
  const handleSignOut = () => signOut();

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="My profile"
        pageDescription="Pay, labour cost and margin never appear here."
      />

      <SectionCard title="My details" icon={User}>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Avatar size="lg">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getInitials(name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <b>{name}</b>
              <span className="text-muted-foreground">{subtitle}</span>
            </div>
          </div>

          <KeyValueList
            items={[
              { label: "Employee ID", value: employeeId },
              { label: "Language", value: language },
            ]}
          />

          <Button
            onClick={handleSignOut}
            loading={isSigningOut}
            variant="outline"
            leftIcon={<LogOut />}
            className="w-fit"
          >
            Sign out
          </Button>
        </div>
      </SectionCard>
    </PageFlexCol>
  );
};

export default TabletProfile;
