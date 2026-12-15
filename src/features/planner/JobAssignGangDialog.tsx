// IMPORTS
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import AppLoader from "@/components/common/AppLoader";
import { useGetGangs } from "@/hooks/gangHooks";
import { useAssignGangToJob } from "@/hooks/useJobHook";
import { cn } from "@/lib/utils";
import type { JobAssignGangDialogProps } from "@/types/planner";

// CMP
const JobAssignGangDialog = ({
  job,
  open,
  onClose,
}: JobAssignGangDialogProps) => {
  // VARS
  const [selectedGangId, setSelectedGangId] = useState("");
  const gangsQuery = useGetGangs(
    {
      type: job.jobType,
      companyId: job.companyDetails?._id,
      status: "active",
      limit: 100,
    },
    // NOTE: without the job's company the list would hold every company's gangs, so it is not fetched
    { enabled: open && Boolean(job.companyDetails), fetchAllPages: true },
  );
  const gangs = gangsQuery.data?.data.gangs ?? [];
  const { mutate: assignGang, isPending: isAssigning } = useAssignGangToJob();

  // FUNCTIONS
  const handleAssign = () => {
    if (!selectedGangId) return;

    assignGang(
      { jobId: job._id, body: { gangId: selectedGangId } },
      { onSuccess: onClose },
    );
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      title="Assign a gang"
      description="Choose an active gang from this job's company and trade."
      size="lg"
      footer={
        selectedGangId && (
          <AppButton size="sm" onClick={handleAssign} disabled={isAssigning}>
            {isAssigning ? "Assigning..." : "Assign to job"}
          </AppButton>
        )
      }
    >
      {gangsQuery.isPending && <AppLoader />}

      {gangsQuery.isError && (
        <AppAlert
          variant="danger"
          title="Available gangs could not be loaded"
          description="Close the dialog and try again."
        />
      )}

      {!gangsQuery.isPending && !gangsQuery.isError && gangs.length === 0 && (
        <AppAlert
          variant="info"
          title="No available gangs"
          description="There are no active gangs matching this job's company and trade."
        />
      )}

      {!gangsQuery.isPending && !gangsQuery.isError && gangs.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {gangs.map((gang) => {
            const isSelected = selectedGangId === gang._id;

            return (
              <AppButton
                key={gang._id}
                type="button"
                size="sm"
                variant="default"
                aria-pressed={isSelected}
                disabled={isAssigning}
                className={cn(
                  "h-auto min-h-20 w-full justify-start whitespace-normal rounded-md p-3 text-left",
                  isSelected && "ring-2 ring-ring ring-offset-2",
                )}
                onClick={() => setSelectedGangId(gang._id)}
              >
                <span className="flex flex-col items-start gap-1">
                  <span className="font-semibold">{gang.gangCode}</span>
                  <span className="text-xs">
                    Leader: {gang.gangLeader.userDetails?.fullName ?? "Unknown"}
                    {" · "}
                    {gang.totalMembers}{" "}
                    {gang.totalMembers === 1 ? "member" : "members"}
                  </span>
                  {gang.isUnderstaffed && (
                    <span className="text-xs">Understaffed</span>
                  )}
                </span>
              </AppButton>
            );
          })}
        </div>
      )}
    </AppDialog>
  );
};

export default JobAssignGangDialog;
