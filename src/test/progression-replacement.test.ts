import { beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({ upsert: vi.fn(), rows: [] as Record<string, unknown>[] }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: { getUser: async () => ({ data: { user: { id: "kim" } } }) },
  from: () => ({
    select: () => ({ eq: () => ({ in: async () => ({ data: mock.rows }) }) }),
    upsert: mock.upsert,
  }),
} }));
import { evaluateAndStoreProgression } from "@/lib/data/progression-queries";

beforeEach(() => {
  mock.upsert.mockReset().mockResolvedValue({ error: null });
  mock.rows = [{ exercise_id: "lib-1", target_weight: 50, target_reps_low: 5, target_reps_high: 10, pending_suggestion: { suggestedWeight: 52.5 } }];
});

describe("progression recommendations replace past sessions", () => {
  it("clears a pending increase when the next session no longer earns one", async () => {
    await evaluateAndStoreProgression([{ exerciseId: "lib-1", exerciseName: "Bench Press", weight: 50, reps: 7, targetRepsLow: 5, targetRepsHigh: 10 }]);
    expect(mock.upsert).toHaveBeenCalledWith([expect.objectContaining({ exercise_id: "lib-1", pending_suggestion: null })], { onConflict: "user_id,exercise_id" });
  });
});