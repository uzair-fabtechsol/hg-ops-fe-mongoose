// IMPORTS
import { CloudOff, HardHat } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppLoader from "@/components/common/AppLoader";
import CardGrid from "@/components/common/CardGrid";
import EmptyState from "@/components/common/EmptyState";
import { useGetMe } from "@/hooks/useAuthHook";
import { useGetGangDetails } from "@/hooks/gangHooks";
import {
  useAnswerJobVisitRiskAssessment,
  useGetJobVisitDetails,
} from "@/hooks/useJobVisitHook";
import type { JobVisitRiskAssessment } from "@/response-types/jobVisitResponseType";
import type {
  JobRiskAssessmentsTabProps,
  RiskAssessmentAnswerValues,
} from "@/types/operative";

import OperativeRiskAssessmentCard from "./OperativeRiskAssessmentCard";
import RiskAssessmentAnswerDialog from "./RiskAssessmentAnswerDialog";

// The risk assessment checks copied onto this visit when it was created. The leader of the gang answers them.
// CMP
const JobRiskAssessmentsTab = ({ visitId }: JobRiskAssessmentsTabProps) => {
  // VARS
  const [selected, setSelected] = useState<JobVisitRiskAssessment | null>(null);
  const me = useGetMe().data?.data;
  const { data, isPending, isError, refetch } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;
  const { data: gangResponse } = useGetGangDetails(
    visit?.gangDetails?._id ?? "",
  );
  const { mutate: answer, isPending: isAnswering } =
    useAnswerJobVisitRiskAssessment();
  const riskAssessments = visit?.riskAssessments ?? [];
  const gangLeader = gangResponse?.data.gang.gangLeader;
  // NOTE: the leader today is the leader when present, or the person covering them
  const leaderTodayId =
    gangLeader?.coverStatus === "covered"
      ? gangLeader.coverUserDetails?._id
      : gangLeader?.coverStatus === "present"
        ? gangLeader.userDetails?._id
        : undefined;
  const canAnswer =
    visit?.status === "planned" &&
    Boolean(me) &&
    leaderTodayId === me?.user._id;

  // FUNCTIONS
  const handleClose = () => setSelected(null);

  const handleSubmit = ({
    answer: value,
    photos,
  }: RiskAssessmentAnswerValues) => {
    if (!selected) return;

    answer(
      {
        jobVisitId: visitId,
        riskAssessmentId: selected.riskAssessmentId,
        answer: value === "yes" ? "yes" : "no",
        // Photos are accepted only on questions that require them
        photos: selected.isPhotoRequired ? photos : [],
      },
      // After a failure the dialog stays open, so the leader can try again
      { onSuccess: handleClose },
    );
  };

  // JSX
  if (isPending) return <AppLoader />;

  if (isError)
    return (
      <EmptyState
        icon={CloudOff}
        title="The risk assessments could not be loaded"
        description="Check your connection and try again."
        action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
      />
    );

  if (riskAssessments.length === 0)
    return (
      <EmptyState
        icon={HardHat}
        title="No risk assessments found"
        description="This visit has no risk assessment checks."
      />
    );

  return (
    <>
      <CardGrid columns={2}>
        {riskAssessments.map((riskAssessment) => (
          <OperativeRiskAssessmentCard
            key={riskAssessment.riskAssessmentId}
            riskAssessment={riskAssessment}
            onAnswer={canAnswer ? setSelected : undefined}
          />
        ))}
      </CardGrid>

      <RiskAssessmentAnswerDialog
        riskAssessment={selected}
        onClose={handleClose}
        onSubmit={handleSubmit}
        isPending={isAnswering}
      />
    </>
  );
};

export default JobRiskAssessmentsTab;
