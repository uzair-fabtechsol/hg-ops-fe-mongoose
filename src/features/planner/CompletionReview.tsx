// IMPORTS
import PageTabs from "@/components/common/PageTabs";

import CompletionRamsReviewTab from "./CompletionRamsReviewTab";
import CompletionReviewTab from "./CompletionReviewTab";

// CMP CMP CMP
const CompletionReview = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <PageTabs
      tabs={[
        {
          value: "completion-review",
          label: "Completion review",
          content: <CompletionReviewTab />,
        },
        {
          value: "rams-review",
          label: "RAMS review",
          content: <CompletionRamsReviewTab />,
        },
      ]}
    />
  );
};

export default CompletionReview;
