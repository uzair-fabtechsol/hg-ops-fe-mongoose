// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import MaterialCategoriesTab from "./MaterialCategoriesTab";
import MaterialsTab from "./MaterialsTab";
import SuppliersTab from "./SuppliersTab";
import VansTab from "./VansTab";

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
        { value: "materials", label: "Materials", content: <MaterialsTab /> },
        { value: "suppliers", label: "Suppliers", content: <SuppliersTab /> },
        { value: "vans", label: "Vans", content: <VansTab /> },
      ]}
    />
  );
};

export default Materials;
