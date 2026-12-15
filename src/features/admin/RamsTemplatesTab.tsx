// IMPORTS
import { useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SegmentedToggle from "@/components/common/SegmentedToggle";
import { RAMS_TEMPLATE_VIEW_OPTIONS } from "@/constants/rams";
import type { RamsTemplateView } from "@/types/admin";

import RoofingMethodStatementsSection from "./RoofingMethodStatementsSection";
import RoofingRiskAssessmentsSection from "./RoofingRiskAssessmentsSection";
import ScaffoldingRiskAssessmentsSection from "./ScaffoldingRiskAssessmentsSection";
import ScaffoldingMethodStatementsSection from "./ScaffoldingMethodStatementsSection";

// CMP
const RamsTemplatesTab = () => {
  // VARS
  const [view, setView] = useState<RamsTemplateView>(
    "roofing-risk-assessments",
  );

  // FUNCTIONS

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="RAMS templates"
        pageDescription="Set the risk assessments and method statements the gangs use before work starts."
      />

      <SegmentedToggle
        options={RAMS_TEMPLATE_VIEW_OPTIONS}
        value={view}
        onChange={setView}
        ariaLabel="RAMS template type"
      />

      {view === "roofing-risk-assessments" && <RoofingRiskAssessmentsSection />}
      {view === "roofing-method-statements" && (
        <RoofingMethodStatementsSection />
      )}
      {view === "scaffolding-risk-assessments" && (
        <ScaffoldingRiskAssessmentsSection />
      )}
      {view === "scaffolding-method-statements" && (
        <ScaffoldingMethodStatementsSection />
      )}
    </PageFlexCol>
  );
};

export default RamsTemplatesTab;
