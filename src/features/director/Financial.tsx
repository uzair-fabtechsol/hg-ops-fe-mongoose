// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import FinancialGroupViewTab from "./FinancialGroupViewTab";
import FinancialHomeTab from "./FinancialHomeTab";
import FinancialJobCostsAndProfitTab from "./FinancialJobCostsAndProfitTab";
import FinancialReportsTab from "./FinancialReportsTab";

// CMP CMP CMP
const Financial = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "financial-home",
          label: "Financial home",
          content: <FinancialHomeTab />,
        },
        {
          value: "job-costs-and-profit",
          label: "Job costs & profit",
          content: <FinancialJobCostsAndProfitTab />,
        },
        {
          value: "group-view",
          label: "Group view",
          content: <FinancialGroupViewTab />,
        },
        {
          value: "reports",
          label: "Reports",
          content: <FinancialReportsTab />,
        },
      ]}
    />
  );
};

export default Financial;
