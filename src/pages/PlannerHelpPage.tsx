import Help from "@/components/shared/Help";
import {
  COMMON_QUESTIONS,
  HELP_TOPICS,
  INSTALL_STEPS,
} from "@/dummy-data/planner/help";

// CMP CMP CMP
const PlannerHelpPage = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <Help
      audience="the Roofing Planner"
      topics={HELP_TOPICS}
      questions={COMMON_QUESTIONS}
      installSteps={INSTALL_STEPS}
    />
  );
};

export default PlannerHelpPage;
