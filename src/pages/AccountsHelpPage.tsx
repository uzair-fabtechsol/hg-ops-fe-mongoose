import Help from "@/components/shared/Help";
import {
  COMMON_QUESTIONS,
  HELP_TOPICS,
  INSTALL_STEPS,
} from "@/dummy-data/accounts/help";

// CMP CMP CMP
const AccountsHelpPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Help
      audience="Accounts"
      topics={HELP_TOPICS}
      questions={COMMON_QUESTIONS}
      installSteps={INSTALL_STEPS}
    />
  );
};

export default AccountsHelpPage;
