// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import GangSettingsTab from "./GangSettingsTab";
import GangsTab from "./GangsTab";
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
        { value: "gangs", label: "Gangs", content: <GangsTab /> },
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
