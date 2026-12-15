// IMPORTS
import { Lock } from "lucide-react";

import CardGrid from "@/components/common/CardGrid";
import LinkCard from "@/components/common/LinkCard";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import { Badge } from "@/components/ui/badge";
import {
  FINANCIAL_LINKS,
  FINANCIAL_SUMMARY,
} from "@/dummy-data/director/financialHome";

// CMP CMP CMP
const FinancialHomeTab = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Financial area"
        pageDescription="October 2026 to date. Costs, margin and profit are never shown to operatives or on the wallboard."
        pageHeaderRightSection={
          <Badge variant="danger">
            <Lock /> Restricted
          </Badge>
        }
      />

      <CardGrid columns={3}>
        {FINANCIAL_SUMMARY.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </CardGrid>

      <div className="flex flex-col gap-4">
        <CardGrid columns={2}>
          {FINANCIAL_LINKS.map((item) => (
            <LinkCard key={item.title} {...item} />
          ))}
        </CardGrid>

        <p className="text-muted-foreground">
          VAT and reverse charge treatment is set by the companies' accountant.
        </p>
      </div>
    </PageFlexCol>
  );
};

export default FinancialHomeTab;
