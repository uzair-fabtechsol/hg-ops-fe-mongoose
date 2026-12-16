// IMPORTS
import GangsTab from "@/components/common/GangsTab";
import PageTabs from "@/components/common/PageTabs";
import { ADMIN_GANG_DETAILS_PATH } from "@/constants/gang";

import GangSettingsTab from "./GangSettingsTab";
import InspectorsTab from "./InspectorsTab";
import OperativesAndRatesTab from "./OperativesAndRatesTab";
import UsersAndRolesTab from "./UsersAndRolesTab";

// CMP CMP CMP
const People = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "users-and-roles",
          label: "Users & roles",
          content: <UsersAndRolesTab />,
        },
        {
          value: "operatives-and-rates",
          label: "Operatives & rates",
          content: <OperativesAndRatesTab />,
        },
        {
          value: "gang-settings",
          label: "Gang settings",
          content: <GangSettingsTab />,
        },
        {
          value: "gangs",
          label: "Gangs",
          content: <GangsTab gangDetailsBasePath={ADMIN_GANG_DETAILS_PATH} />,
        },
        {
          value: "inspectors",
          label: "Inspectors",
          content: <InspectorsTab />,
        },
      ]}
    />
  );
};

export default People;
