import JobHistory from "@/components/shared/JobHistory";
import { JOB_HISTORY } from "@/dummy-data/accounts/jobHistory";

// CMP CMP CMP
const AccountsJobHistoryPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <JobHistory
      job={JOB_HISTORY}
      recordNote="Accounts can read the history but cannot edit job data."
    />
  );
};

export default AccountsJobHistoryPage;
