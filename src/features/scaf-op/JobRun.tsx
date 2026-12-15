// IMPORTS
import { useCallback, useState } from "react";

import PageFlexCol from "@/components/common/PageFlexCol";
import StepBadges from "@/components/common/StepBadges";
import { RUN_STEPS } from "@/constants/scafOpJob";
import {
  SCAF_OP_JOBS,
  SCAF_OP_JOBS_CLOCKED_IN_AT,
} from "@/dummy-data/scaf-op/jobs";
import type { VisitClock } from "@/types/shared";
import type {
  ScafOpJob,
  ScafOpJobDetail,
  ScafOpJobState,
  ScafOpLogEntry,
  ScafOpRunProgress,
  ScafOpRunStep,
  ScafOpSignOff,
  ScafOpWorkTab,
} from "@/types/scafOp";
import {
  formatClockTime,
  formatVisitClock,
  getCurrentTime,
} from "@/utils/date";
import {
  getVisitElapsed,
  pauseVisitClock,
  resumeVisitClock,
  startVisitClock,
} from "@/utils/visitClock";

import JobDetail from "./JobDetail";
import JobFile from "./JobFile";
import JobFinish from "./JobFinish";
import JobHandover from "./JobHandover";
import JobSafety from "./JobSafety";
import JobSafetyBlocked from "./JobSafetyBlocked";
import JobWork from "./JobWork";

// TYPES
type JobRunProps = {
  job: ScafOpJob;
  detail: ScafOpJobDetail;
};

// CONSTANTS
const GANG_SIZE = 2;

// How long a job that is already running has been on site, until the real clock comes from the API
const RESUMED_ON_SITE_MS = 70 * 60 * 1000;

const EMPTY_PROGRESS: ScafOpRunProgress = {
  completionPhotos: 0,
  beforePhotos: 0,
  afterPhotos: 0,
  materialsUsed: 0,
  materialsRequested: 0,
};

// The steps of the badges above the page, for each screen of the flow
const STEP_INDEX: Record<ScafOpRunStep, number> = {
  detail: 0,
  safety: 1,
  blocked: 1,
  work: 2,
  finish: 3,
  handover: 4,
  file: 0,
};

// TODO: replace with the sign-off of the job from the API
const SAMPLE_SIGN_OFF: ScafOpSignOff = {
  by: "A. Walker",
  client: "Mr Hughes",
  time: "11:20",
  note: "",
  checks: [],
  hasTagPhoto: true,
};

// One scaffold job from first look to the client's signature
// CMP CMP CMP
const JobRun = ({ job, detail }: JobRunProps) => {
  // VARS
  // A job that was started before opens with its clock, any other job starts from its detail
  const wasStarted = job.state !== "sched";
  const [state, setState] = useState<ScafOpJobState>(job.state);
  const [step, setStep] = useState<ScafOpRunStep>("detail");
  const [hasPassedSafety, setHasPassedSafety] = useState(wasStarted);
  // The work screen stays mounted once the safety check is passed, so photos are kept
  const [hasWork, setHasWork] = useState(
    job.state === "live" || job.state === "paused",
  );
  const [failedQuestion, setFailedQuestion] = useState("");
  // TODO: restore the real clock, log and records of the running job once the API is available
  const [clock, setClock] = useState<VisitClock | null>(() => {
    if (!wasStarted) return null;

    const now = Date.now();
    const running = startVisitClock(now - RESUMED_ON_SITE_MS);

    return job.state === "live" ? running : pauseVisitClock(running, now);
  });
  const [pauseReason, setPauseReason] = useState(
    job.state === "paused" ? "Paused" : "",
  );
  const [log, setLog] = useState<ScafOpLogEntry[]>([]);
  const [activity, setActivity] = useState<Record<string, number>>({});
  const [progress, setProgress] = useState(EMPTY_PROGRESS);
  const [workTab, setWorkTab] = useState<ScafOpWorkTab>("work");
  const [signOff, setSignOff] = useState<ScafOpSignOff | null>(
    job.state === "done" ? SAMPLE_SIGN_OFF : null,
  );
  // When a screen with the labour summary was opened, so its times do not change while it is open
  const [viewedAt, setViewedAt] = useState(0);

  const openJob = SCAF_OP_JOBS.find(
    ({ state: jobState }) => jobState !== "sched" && jobState !== "done",
  );
  const isClockedIn = !!SCAF_OP_JOBS_CLOCKED_IN_AT;

  // The first reason that stops the job from being started, empty when it can start
  let startBlocker = "";
  if (!isClockedIn) startBlocker = "Clock in at HQ to unlock your jobs.";
  else if (openJob) startBlocker = `Close ${openJob.id} first.`;

  const elapsed = clock ? getVisitElapsed(clock, viewedAt) : 0;
  const onSite = formatVisitClock(elapsed);
  const personHours = ((elapsed * GANG_SIZE) / 3600000).toFixed(2);

  // FUNCTIONS
  // Newest first, like the job log of the design
  const addLog = (action: string, text: string) => {
    setLog((current) => [
      { time: getCurrentTime(), action, detail: text },
      ...current,
    ]);
  };

  // A stable function, because the tabs of the work screen call it from an effect
  const handleProgressChange = useCallback(
    (change: Partial<ScafOpRunProgress>) => {
      setProgress((current) => ({ ...current, ...change }));
    },
    [],
  );

  const handleOpenWithLabour = (next: ScafOpRunStep) => {
    setViewedAt(Date.now());
    setStep(next);
  };

  // TODO: stamp the start time and the gang through the API once the backend is available
  const handleStart = () => {
    setClock(startVisitClock(Date.now()));
    setState("live");
    addLog("Job started", "Labour clock started for both operatives");
    setStep("safety");
  };

  const handleBackToJob = () => {
    if (!hasPassedSafety) {
      setStep("safety");
      return;
    }

    setHasWork(true);
    setStep("work");
  };

  const handleSafetyPass = () => {
    setHasPassedSafety(true);
    setHasWork(true);
    addLog(
      "Safety check passed",
      "All questions answered, no critical failure",
    );
    setStep("work");
  };

  // TODO: tell the Controller through the API once the backend is available
  const handleSafetyFail = (question: string) => {
    setFailedQuestion(question);
    setClock((current) => current && pauseVisitClock(current, Date.now()));
    addLog("Safety check failed", `${question} The Controller is notified.`);
    setStep("blocked");
  };

  const handleCleared = () => {
    setFailedQuestion("");
    setClock((current) => current && resumeVisitClock(current, Date.now()));
    addLog("Block cleared by the Controller", "The safety check is repeated.");
    setStep("safety");
  };

  const handlePause = (reason: string) => {
    setClock((current) => current && pauseVisitClock(current, Date.now()));
    setState("paused");
    setPauseReason(reason);
    addLog("Job paused", reason);
  };

  const handleResume = () => {
    setClock((current) => current && resumeVisitClock(current, Date.now()));
    setState("live");
    setPauseReason("");
    addLog("Work resumed", "Labour clock running again");
  };

  const handleRecord = (item: string, quantity: number) => {
    setActivity((current) => ({
      ...current,
      [item]: (current[item] ?? 0) + quantity,
    }));
    addLog("Activity recorded", `${item} +${quantity}`);
  };

  // TODO: stop the labour clock through the API once the backend is available
  const handleFinish = () => {
    setClock((current) => current && pauseVisitClock(current, Date.now()));
    setState("finished");
    addLog("Job finished", "Labour clock stopped. Handover and sign-off next.");
    handleOpenWithLabour("handover");
  };

  // TODO: save the sign-off and unlock the next job through the API
  const handleSign = (record: ScafOpSignOff) => {
    setSignOff(record);
    setState("done");
    addLog("Signed off", `Accepted by ${record.client}. Job closed.`);
    setStep("detail");
  };

  // JSX JSX JSX
  return (
    <PageFlexCol backButton={step === "detail"}>
      {step !== "file" && (
        <StepBadges steps={RUN_STEPS} current={STEP_INDEX[step]} />
      )}

      {step === "detail" && (
        <JobDetail
          job={job}
          detail={detail}
          state={state}
          startBlocker={startBlocker}
          hasPassedSafety={hasPassedSafety}
          signOff={signOff}
          onStart={handleStart}
          onBackToJob={handleBackToJob}
          onHandover={() => handleOpenWithLabour("handover")}
          onOpenFile={() => setStep("file")}
        />
      )}

      {step === "safety" && (
        <JobSafety
          jobId={job.id}
          onPass={handleSafetyPass}
          onFail={handleSafetyFail}
        />
      )}

      {step === "blocked" && (
        <JobSafetyBlocked question={failedQuestion} onCleared={handleCleared} />
      )}

      {hasWork && clock && (
        <div className={step === "work" ? "flex flex-col gap-8" : "hidden"}>
          <JobWork
            job={job}
            detail={detail}
            clock={clock}
            pauseReason={pauseReason}
            log={log}
            activity={activity}
            tab={workTab}
            onTabChange={setWorkTab}
            onPause={handlePause}
            onResume={handleResume}
            onRecord={handleRecord}
            onProgressChange={handleProgressChange}
            onFinish={() => handleOpenWithLabour("finish")}
            onOpenFile={() => setStep("file")}
          />
        </div>
      )}

      {step === "finish" && clock && (
        <JobFinish
          job={job}
          detail={detail}
          progress={progress}
          activity={activity}
          onSite={onSite}
          personHours={personHours}
          startedAt={formatClockTime(new Date(clock.startedAt))}
          onOpenTab={(tab) => {
            setWorkTab(tab);
            setStep("work");
          }}
          onBackToWork={() => setStep("work")}
          onFinish={handleFinish}
        />
      )}

      {step === "handover" && (
        <JobHandover
          job={job}
          onSite={onSite}
          personHours={personHours}
          onSign={handleSign}
        />
      )}

      {step === "file" && (
        <JobFile
          job={job}
          state={state}
          hasPassedSafety={hasPassedSafety}
          failedQuestion={failedQuestion}
          signOff={signOff}
          progress={progress}
          onBack={() =>
            setStep(state === "live" || state === "paused" ? "work" : "detail")
          }
          onHandover={() => handleOpenWithLabour("handover")}
        />
      )}
    </PageFlexCol>
  );
};

export default JobRun;
