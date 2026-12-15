// IMPORTS
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import type { ProfileData } from "@/types/shared";

import ProfileDetailsSection from "./ProfileDetailsSection";
import ProfileNotificationsSection from "./ProfileNotificationsSection";
import ProfilePasswordSection from "./ProfilePasswordSection";
import ProfilePreferencesSection from "./ProfilePreferencesSection";

// TYPES
type ProfileProps = {
  profile: ProfileData;
};

// Own details, sign-in security and preferences of the signed-in user
// CMP CMP CMP
const Profile = ({ profile }: ProfileProps) => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Profile & settings"
        pageDescription="Your details and sign-in security."
      />

      <CardGrid columns={2}>
        <ProfileDetailsSection profile={profile} />
        <ProfilePasswordSection />
      </CardGrid>

      <CardGrid columns={2}>
        {profile.fixedNotification && (
          <ProfileNotificationsSection notice={profile.fixedNotification} />
        )}
        <ProfilePreferencesSection profile={profile} />
      </CardGrid>
    </PageFlexCol>
  );
};

export default Profile;
