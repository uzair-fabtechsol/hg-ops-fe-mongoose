import Search from "@/components/shared/Search";
import { SEARCH_RESULTS } from "@/dummy-data/planner/search";

// CMP CMP CMP
const PlannerSearchPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Search
      results={SEARCH_RESULTS}
      scope="limited to what the Roofing Planner may see"
    />
  );
};

export default PlannerSearchPage;
