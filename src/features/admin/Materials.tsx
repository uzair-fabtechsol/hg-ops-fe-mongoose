// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import MaterialCategoriesTab from "./MaterialCategoriesTab";
import MaterialsTab from "./MaterialsTab";
import StockMovementsTab from "./StockMovementsTab";
import SuppliersTab from "./SuppliersTab";
import VansTab from "./VansTab";
import VanStockTab from "./VanStockTab";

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
        { value: "stock", label: "Van stock", content: <VanStockTab /> },
        {
          value: "movements",
          label: "Stock movements",
          content: <StockMovementsTab />,
        },
      ]}
    />
  );
};

export default Materials;
