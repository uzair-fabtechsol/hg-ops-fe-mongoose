import Help from "@/components/shared/Help";
import {
  COMMON_QUESTIONS,
  HELP_TOPICS,
  INSTALL_STEPS,
} from "@/dummy-data/operative/help";

// CMP CMP CMP
const OperativeHelpPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Help
      audience="the Roofing Operative"
      topics={HELP_TOPICS}
      questions={COMMON_QUESTIONS}
      installSteps={INSTALL_STEPS}
    />
  );
};

export default OperativeHelpPage;
