import Search from "@/components/shared/Search";
import { SEARCH_GROUPS, SEARCH_RESULTS } from "@/dummy-data/accounts/search";

// CMP CMP CMP
const AccountsSearchPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Search
      results={SEARCH_RESULTS}
      groups={SEARCH_GROUPS}
      scope="limited to what Accounts may see: verified jobs, invoices and credit notes"
    />
  );
};

export default AccountsSearchPage;
