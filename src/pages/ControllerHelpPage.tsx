import Help from "@/components/shared/Help";
import {
  COMMON_QUESTIONS,
  HELP_TOPICS,
  INSTALL_STEPS,
} from "@/dummy-data/controller/help";

// CMP CMP CMP
const ControllerHelpPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Help
      audience="the Scaff-Ops Controller"
      topics={HELP_TOPICS}
      questions={COMMON_QUESTIONS}
      installSteps={INSTALL_STEPS}
    />
  );
};

export default ControllerHelpPage;
