import { describe, expect, it } from "vitest";
import { EXERCISE_LIBRARY } from "@/lib/exercise-library";

describe("requested library movements", () => {
  it("includes hex bar deadlifts with their own unique ID", () => {
    const exercise = EXERCISE_LIBRARY.find(ex => ex.name === "Hex Bar Deadlift");
    expect(exercise?.equipment).toBe("Hex Bar");
    expect(EXERCISE_LIBRARY.filter(ex => ex.id === exercise?.id)).toHaveLength(1);
  });
  it("includes converging chest press as a separate machine movement", () => {
    expect(EXERCISE_LIBRARY.find(ex => ex.name === "Converging Chest Press")?.id).toBe("lib-74");
  });
  it("keeps unassisted pull-ups available without changing their history ID", () => {
    expect(EXERCISE_LIBRARY.find(ex => ex.name === "Pull-Ups")).toMatchObject({ id: "lib-6", equipment: "Bodyweight" });
  });
});