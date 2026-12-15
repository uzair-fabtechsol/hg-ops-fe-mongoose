// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import ClientsTab from "./ClientsTab";
import CompaniesTab from "./CompaniesTab";
import ContractsTab from "./ContractsTab";
import PriorityRulesTab from "./PriorityRulesTab";
import SorCatalogueTab from "./SorCatalogueTab";
import VariationRulesTab from "./VariationRulesTab";

// CMP CMP CMP
const ClientsAndPrices = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        { value: "clients", label: "Clients", content: <ClientsTab /> },
        {
          value: "sor-catalogue",
          label: "SOR catalogue",
          content: <SorCatalogueTab />,
        },
        { value: "contracts", label: "Contracts", content: <ContractsTab /> },
        {
          value: "priority-rules",
          label: "Priority rules",
          content: <PriorityRulesTab />,
        },
        {
          value: "variation-rules",
          label: "Variation rules",
          content: <VariationRulesTab />,
        },

        { value: "companies", label: "Companies", content: <CompaniesTab /> },
      ]}
    />
  );
};

export default ClientsAndPrices;
