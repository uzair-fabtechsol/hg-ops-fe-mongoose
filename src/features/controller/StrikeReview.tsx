// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import HoldExceptionsTab from "./HoldExceptionsTab";
import StrikeReviewTab from "./StrikeReviewTab";

// CMP CMP CMP
const StrikeReview = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "strike-review",
          label: "Strike review",
          content: <StrikeReviewTab />,
        },
        {
          value: "hold-exceptions",
          label: "Hold exceptions",
          content: <HoldExceptionsTab />,
        },
      ]}
    />
  );
};

export default StrikeReview;
