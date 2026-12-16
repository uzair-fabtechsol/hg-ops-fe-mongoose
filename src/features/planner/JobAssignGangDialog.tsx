// IMPORTS
import { useState } from "react";

import AppAlert from "@/components/common/AppAlert";
import AppButton from "@/components/common/AppButton";
import AppDialog from "@/components/common/AppDialog";
import AppLoader from "@/components/common/AppLoader";
import { useGetGangs } from "@/hooks/gangHooks";
import { useAssignGangToJob, useReassignJobGang } from "@/hooks/useJobHook";
import { cn } from "@/lib/utils";
import type { JobAssignGangDialogProps } from "@/types/planner";

// Assigns a gang to a new job, or moves an assigned job to another gang
// CMP
const JobAssignGangDialog = ({
  job,
  open,
  onClose,
}: JobAssignGangDialogProps) => {
  // VARS
  const currentGangId = job.jobAssignmentDetails?.gangDetails?._id;
  // NOTE: a job that has a gang is moved to another one, never assigned again
  const isReassigning = Boolean(job.jobAssignmentDetails);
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
  // NOTE: the API rejects a move to the gang the job already has
  const gangs = (gangsQuery.data?.data.gangs ?? []).filter(
    ({ _id: id }) => id !== currentGangId,
  );
  const { mutate: assignGang, isPending: isAssignPending } =
    useAssignGangToJob();
  const { mutate: reassignGang, isPending: isReassignPending } =
    useReassignJobGang();
  const isAssigning = isAssignPending || isReassignPending;

  // FUNCTIONS
  const handleAssign = () => {
    if (!selectedGangId) return;

    const variables = { jobId: job._id, body: { gangId: selectedGangId } };
    if (isReassigning) {
      reassignGang(variables, { onSuccess: onClose });
      return;
    }

    assignGang(variables, { onSuccess: onClose });
  };

  // JSX
  return (
    <AppDialog
      open={open}
      onClose={onClose}
      title={isReassigning ? "Change the gang" : "Assign a gang"}
      description={
        isReassigning
          ? "Choose another active gang from this job's company and trade."
          : "Choose an active gang from this job's company and trade."
      }
      size="lg"
      footer={
        selectedGangId && (
          <AppButton onClick={handleAssign} loading={isAssigning}>
            {isReassigning ? "Move to gang" : "Assign to job"}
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
          description={
            isReassigning
              ? "There is no other active gang matching this job's company and trade."
              : "There are no active gangs matching this job's company and trade."
          }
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
