import { expect, it } from "vitest";

it("selects only the latest matching workout, with creation time breaking same-day ties", async () => {
  sessionStorage.setItem("ik-demo", "1");
  const { supabase } = await import("@/lib/demo-supabase");
  const { fetchLastSessionData } = await import("@/lib/data/workout-queries");
  const workoutId = "session-selection-test";
  await supabase.from("workout_history").insert([
    { id: "older-date", user_id: "demo-user", workout_id: workoutId, date: "2026-11-18", created_at: "2026-11-26T12:00:00Z" },
    { id: "same-day-earlier", user_id: "demo-user", workout_id: workoutId, date: "2026-11-19", created_at: "2026-11-19T09:00:00Z" },
    { id: "latest-match", user_id: "demo-user", workout_id: workoutId, date: "2026-11-19", created_at: "2026-11-19T11:00:00Z" },
    { id: "other-type", user_id: "demo-user", workout_id: "other-workout", date: "2026-11-20", created_at: "2026-11-20T12:00:00Z" },
  ] as never);
  await supabase.from("workout_sets").insert([
    { id: "s1", workout_history_id: "older-date", exercise_id: "old", reps: 10, weight: 40, set_index: 0 },
    { id: "s2", workout_history_id: "same-day-earlier", exercise_id: "earlier", reps: 10, weight: 40, set_index: 0 },
    { id: "s3", workout_history_id: "latest-match", exercise_id: "latest", reps: 7, weight: 45, set_index: 0 },
  ] as never);
  const latest = await fetchLastSessionData(workoutId);
  expect(Object.keys(latest)).toEqual(["latest"]);
  expect(latest.latest[0]).toMatchObject({ reps: 7, weight: 45 });
});