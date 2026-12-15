import type { VisitClock } from "@/types/shared";

export const startVisitClock = (now: number): VisitClock => ({
  startedAt: now,
  pausedAt: null,
  pausedMs: 0,
});

export const pauseVisitClock = (clock: VisitClock, now: number): VisitClock =>
  clock.pausedAt === null ? { ...clock, pausedAt: now } : clock;

export const resumeVisitClock = (clock: VisitClock, now: number): VisitClock =>
  clock.pausedAt === null
    ? clock
    : {
        ...clock,
        pausedAt: null,
        pausedMs: clock.pausedMs + (now - clock.pausedAt),
      };

// Time on site so far, without the time the job was paused
export const getVisitElapsed = (clock: VisitClock, now: number) =>
  (clock.pausedAt ?? now) - clock.startedAt - clock.pausedMs;
