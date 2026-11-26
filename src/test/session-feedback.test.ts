import { beforeEach, describe, expect, it } from "vitest";
import { readSessionFeedback, saveSessionFeedback, emptySessionFeedback, sessionWeightRecommendations } from "@/lib/session-feedback";

const now = new Date("2026-11-26T06:09:00");
const feedback = { notes: { press: "Keep elbows tucked" }, weightUp: { press: [0] }, weightDown: {} };

beforeEach(() => localStorage.clear());

describe("previous-session feedback", () => {
  it("shows notes from last week's latest matching session", () => {
    saveSessionFeedback("kim", "upper-a", "last", feedback);
    expect(readSessionFeedback("kim", "upper-a", { id: "last", date: "2026-11-19" }, now).notes).toEqual(feedback.notes);
  });
  it("does not show notes from two weeks ago", () => {
    saveSessionFeedback("kim", "upper-a", "last", feedback);
    expect(readSessionFeedback("kim", "upper-a", { id: "last", date: "2026-11-12" }, now).notes).toEqual({});
  });
  it("does not fall back to notes from an older session when the latest has none", () => {
    saveSessionFeedback("kim", "upper-a", "old", feedback);
    expect(readSessionFeedback("kim", "upper-a", { id: "new", date: "2026-11-19" }, now)).toEqual(emptySessionFeedback());
    saveSessionFeedback("kim", "upper-a", "new", emptySessionFeedback());
    expect(readSessionFeedback("kim", "upper-a", { id: "new", date: "2026-11-19" }, now).notes).toEqual({});
  });
  it("does not share notes across workout types or users", () => {
    saveSessionFeedback("kim", "upper-a", "last", feedback);
    expect(readSessionFeedback("kim", "upper-b", { id: "last", date: "2026-11-19" }, now).notes).toEqual({});
    expect(readSessionFeedback("other", "upper-a", { id: "last", date: "2026-11-19" }, now).notes).toEqual({});
  });
  it("does not display this week's notes as last week's notes", () => {
    saveSessionFeedback("kim", "upper-a", "last", feedback);
    expect(readSessionFeedback("kim", "upper-a", { id: "last", date: "2026-11-23" }, now).notes).toEqual({});
  });
  it("replaces rather than merges feedback on the next save", () => {
    saveSessionFeedback("kim", "upper-a", "old", feedback);
    saveSessionFeedback("kim", "upper-a", "new", { notes: {}, weightUp: {}, weightDown: { row: [1] } });
    expect(readSessionFeedback("kim", "upper-a", { id: "new", date: "2026-11-19" }, now)).toEqual({ notes: {}, weightUp: {}, weightDown: { row: [1] } });
  });
  it("recomputes weight reminders solely from the supplied session using 5–10 reps", () => {
    const exercises = [{ id: "press", reps: "5-10" }, { id: "row", reps: "5-10" }];
    expect(sessionWeightRecommendations(exercises, { press: [{ reps: 10 }, { reps: 4 }] })).toEqual({ weightUp: { press: [0] }, weightDown: { press: [1] } });
    expect(sessionWeightRecommendations(exercises, { row: [{ reps: 7 }] })).toEqual({ weightUp: {}, weightDown: {} });
  });
  it("ignores timed intervals and empty sets", () => {
    expect(sessionWeightRecommendations([{ id: "run", reps: "60", repLabel: "Sec" }, { id: "row", reps: "5-10" }], { run: [{ reps: 70 }], row: [{ reps: 0 }] })).toEqual({ weightUp: {}, weightDown: {} });
  });
  it("does not use warm-ups or 1RM tests for weight reminders", () => {
    expect(sessionWeightRecommendations([{ id: "press", reps: "5-10" }], { press: [{ reps: 10, setType: "warmup" }, { reps: 1, setType: "1rm_test" }, { reps: 7, setType: "working" }] })).toEqual({ weightUp: {}, weightDown: {} });
  });
});