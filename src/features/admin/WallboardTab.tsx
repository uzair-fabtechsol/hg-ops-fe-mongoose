// IMPORTS
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";

import WallboardDisplayForm from "./WallboardDisplayForm";
import WallboardLoginCard from "./WallboardLoginCard";
import WallboardPanelsCard from "./WallboardPanelsCard";

// CMP CMP CMP
const WallboardTab = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Wallboard settings"
        pageDescription="Configure the read-only wallboard view and its dedicated login. It shows no pay or financial data."
        pageHeaderRightSection={
          <StatusBadge label="Read only display" tone="neutral" />
        }
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-4">
          <WallboardPanelsCard />
          <WallboardDisplayForm />
        </div>
        <WallboardLoginCard />
      </div>
    </PageFlexCol>
  );
};

export default WallboardTab;
