import Search from "@/components/shared/Search";
import { SEARCH_RESULTS } from "@/dummy-data/admin/search";

// CMP CMP CMP
const AdminSearchPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Search
      results={SEARCH_RESULTS}
      scope="limited to what the Administrator may see"
    />
  );
};

export default AdminSearchPage;
