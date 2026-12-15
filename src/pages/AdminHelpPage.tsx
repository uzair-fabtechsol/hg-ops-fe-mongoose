import Help from "@/components/shared/Help";
import {
  COMMON_QUESTIONS,
  HELP_TOPICS,
  INSTALL_STEPS,
} from "@/dummy-data/admin/help";

// CMP CMP CMP
const AdminHelpPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Help
      audience="the Administrator"
      topics={HELP_TOPICS}
      questions={COMMON_QUESTIONS}
      installSteps={INSTALL_STEPS}
    />
  );
};

export default AdminHelpPage;
