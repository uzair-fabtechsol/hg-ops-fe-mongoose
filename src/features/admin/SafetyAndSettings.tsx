// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import NotificationsTab from "./NotificationsTab";
import RamsTemplatesTab from "./RamsTemplatesTab";
import WallboardTab from "./WallboardTab";

// CMP CMP CMP
const SafetyAndSettings = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "rams-templates",
          label: "RAMS templates",
          content: <RamsTemplatesTab />,
        },
        {
          value: "notifications",
          label: "Notifications",
          content: <NotificationsTab />,
        },
        { value: "wallboard", label: "Wallboard", content: <WallboardTab /> },
      ]}
    />
  );
};

export default SafetyAndSettings;
