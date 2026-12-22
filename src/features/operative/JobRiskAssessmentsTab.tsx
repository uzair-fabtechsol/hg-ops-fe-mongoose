// IMPORTS
import { CloudOff, HardHat, Plus } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import CardGrid from "@/components/common/CardGrid";
import EmptyState from "@/components/common/EmptyState";
import { useGetMe } from "@/hooks/useAuthHook";
import { useGetGangDetails } from "@/hooks/gangHooks";
import {
  useAnswerJobVisitRiskAssessment,
  useCreateJobVisitCustomRiskAssessment,
  useGetJobVisitDetails,
  useUpdateJobVisitRiskAssessmentAnswer,
  useUploadJobVisitRiskAssessmentPhotos,
} from "@/hooks/useJobVisitHook";
import type { JobVisitRiskAssessment } from "@/response-types/jobVisitResponseType";
import type {
  CustomRiskAssessmentValues,
  JobRiskAssessmentsTabProps,
  RiskAssessmentAnswerValues,
} from "@/types/operative";
import { canShowAddVisitRams, isVisitTimerActive } from "@/utils/visitTimer";

import AddRiskAssessmentDialog from "./AddRiskAssessmentDialog";
import OperativeRiskAssessmentCard from "./OperativeRiskAssessmentCard";
import RiskAssessmentAnswerDialog from "./RiskAssessmentAnswerDialog";

// The risk assessment checks copied onto this visit when it was created. The leader of the gang answers them.
// CMP
const JobRiskAssessmentsTab = ({ visitId }: JobRiskAssessmentsTabProps) => {
  // VARS
  const [selected, setSelected] = useState<JobVisitRiskAssessment | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const me = useGetMe().data?.data;
  const { data, isPending, isError, refetch } = useGetJobVisitDetails(visitId);
  const visit = data?.data.jobVisit;
  const { data: gangResponse } = useGetGangDetails(
    visit?.gangDetails?._id ?? "",
  );
  const { mutate: answer, isPending: isAnswering } =
    useAnswerJobVisitRiskAssessment();
  const { mutate: updateAnswer, isPending: isUpdating } =
    useUpdateJobVisitRiskAssessmentAnswer();
  const { mutate: addRiskAssessment, isPending: isAdding } =
    useCreateJobVisitCustomRiskAssessment();
  const { mutate: uploadPhotos, isPending: isUploading } =
    useUploadJobVisitRiskAssessmentPhotos();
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

  const canShowAdd = canShowAddVisitRams(visit, me?.isGangLeader ?? false);
  const canAdd = visit !== undefined && isVisitTimerActive(visit);

  // FUNCTIONS
  const handleClose = () => setSelected(null);

  const handleAdd = (values: CustomRiskAssessmentValues) => {
    addRiskAssessment(
      {
        jobVisitId: visitId,
        hazardTitle: values.hazardTitle,
        questionText: values.questionText,
        // The help text is optional, so an empty one is not sent
        ...(values.helpText && { helpText: values.helpText }),
        isCritical: values.isCritical,
        isPhotoRequired: values.isPhotoRequired,
      },
      // After a failure the dialog stays open, so the leader can try again
      { onSuccess: () => setIsAddOpen(false) },
    );
  };

  const handleSubmit = ({
    answer: value,
    keptPhotos,
    photos,
  }: RiskAssessmentAnswerValues) => {
    if (!selected) return;

    const { riskAssessmentId, isPhotoRequired, answer: savedAnswer } = selected;
    // Photos are accepted only on questions that require them
    const files = isPhotoRequired ? photos : [];
    const keptUrls = isPhotoRequired ? keptPhotos : [];

    const saveAnswer = (newKeys: string[]) => {
      const body = {
        jobVisitId: visitId,
        riskAssessmentId,
        answer: value === "yes" ? ("yes" as const) : ("no" as const),
        // The complete list: the saved photos to keep (URLs as received) and the new uploads (keys)
        photos: [...keptUrls, ...newKeys],
      };
      // After a failure the dialog stays open, so the leader can try again
      const options = { onSuccess: handleClose };

      // NOTE: a question is answered once, then its answer is changed with the update API
      if (savedAnswer) updateAnswer(body, options);
      else answer(body, options);
    };

    if (files.length === 0) {
      saveAnswer([]);
      return;
    }

    // The answer takes the keys of the uploaded photos, never the files
    uploadPhotos(
      { jobVisitId: visitId, riskAssessmentId, photos: files },
      { onSuccess: saveAnswer },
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

  return (
    <>
      {canShowAdd && (
        <div className="flex justify-start items-center gap-3">
          <AppButton
            disabled={!canAdd}
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={() => setIsAddOpen(true)}
          >
            Add Risk Assessment
          </AppButton>
          {!canAdd && (
            <p className="text-muted-foreground">Start the timer to add.</p>
          )}
        </div>
      )}

      {riskAssessments.length === 0 ? (
        <EmptyState
          icon={HardHat}
          title="No risk assessments found"
          description="This visit has no risk assessment checks."
        />
      ) : (
        <CardGrid columns={2}>
          {riskAssessments.map((riskAssessment) => (
            <OperativeRiskAssessmentCard
              key={riskAssessment.riskAssessmentId}
              riskAssessment={riskAssessment}
              onAnswer={canAnswer ? setSelected : undefined}
            />
          ))}
        </CardGrid>
      )}

      <AddRiskAssessmentDialog
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAdd}
        isPending={isAdding}
      />

      <RiskAssessmentAnswerDialog
        riskAssessment={selected}
        onClose={handleClose}
        onSubmit={handleSubmit}
        isPending={isUploading || isAnswering || isUpdating}
      />
    </>
  );
};

export default JobRiskAssessmentsTab;
