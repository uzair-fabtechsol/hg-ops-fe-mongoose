// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import QuickBooksPackTab from "./QuickBooksPackTab";
import RoofingExportTab from "./RoofingExportTab";
import ScaffoldingInvoiceTab from "./ScaffoldingInvoiceTab";

// CMP CMP CMP
const InvoicingAndExports = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "roofing-export",
          label: "Roofing export",
          content: <RoofingExportTab />,
        },
        {
          value: "scaffolding-invoice",
          label: "Scaffolding invoice",
          content: <ScaffoldingInvoiceTab />,
        },
        {
          value: "quickbooks-pack",
          label: "QuickBooks pack",
          content: <QuickBooksPackTab />,
        },
      ]}
    />
  );
};

export default InvoicingAndExports;
