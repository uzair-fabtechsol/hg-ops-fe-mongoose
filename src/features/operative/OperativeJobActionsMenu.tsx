// IMPORTS
import { Eye } from "lucide-react";
import { useNavigate } from "react-router";

import AppDropDownMenu from "@/components/common/AppDropDownMenu";
import { OPERATIVE_JOBS } from "@/dummy-data/operative/jobs";
import type { OperativeJobActionsMenuProps } from "@/types/operative";

// Menu of one job's actions in the operative jobs table: view
// CMP
const OperativeJobActionsMenu = ({ job }: OperativeJobActionsMenuProps) => {
  // VARS
  const { address, connectReference } = job;
  const navigate = useNavigate();

  // FUNCTIONS
  // TODO: open the real job once the workspace reads from the API. For now every row opens the first dummy job.
  const handleView = () =>
    navigate(`/operative/jobs?job=${OPERATIVE_JOBS[0].ref}`);

  // JSX
  return (
    <AppDropDownMenu
      items={[{ label: "View", icon: Eye, onSelect: handleView }]}
      label={`Actions for ${connectReference ?? address}`}
    />
  );
};

export default OperativeJobActionsMenu;
