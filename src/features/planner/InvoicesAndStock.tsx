// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import MondayInvoicesTab from "./MondayInvoicesTab";
import SuppliersTab from "./SuppliersTab";
import VanStockTab from "./VanStockTab";

// CMP CMP CMP
const InvoicesAndStock = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "monday-invoices",
          label: "Monday Invoices",
          content: <MondayInvoicesTab />,
        },
        {
          value: "suppliers",
          label: "Suppliers",
          content: <SuppliersTab />,
        },
        {
          value: "van-stock",
          label: "Van Stock",
          content: <VanStockTab />,
        },
      ]}
    />
  );
};

export default InvoicesAndStock;
