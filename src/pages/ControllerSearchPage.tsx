import Search from "@/components/shared/Search";
import { SEARCH_RESULTS } from "@/dummy-data/controller/search";

// CMP CMP CMP
const ControllerSearchPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Search
      results={SEARCH_RESULTS}
      scope="limited to what the Scaff-Ops Controller may see"
    />
  );
};

export default ControllerSearchPage;
