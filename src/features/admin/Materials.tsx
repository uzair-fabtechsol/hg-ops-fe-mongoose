// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import MaterialCategoriesTab from "./MaterialCategoriesTab";

// CMP
const Materials = () => {
  // VARS

  // FUNCTIONS

  // JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "categories",
          label: "Material categories",
          content: <MaterialCategoriesTab />,
        },
      ]}
    />
  );
};

export default Materials;
