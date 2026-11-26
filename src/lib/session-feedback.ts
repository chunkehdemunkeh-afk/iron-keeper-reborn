import { startOfWeek, subWeeks } from "date-fns";
import { STORAGE_KEYS } from "./storage-keys";

export type SessionFeedback = {
  notes: Record<string, string>;
  weightUp: Record<string, number[]>;
  weightDown: Record<string, number[]>;
};

export const emptySessionFeedback = (): SessionFeedback => ({ notes: {}, weightUp: {}, weightDown: {} });

export function sessionWeightRecommendations(exercises: { id: string; reps: string; repLabel?: string }[], sets: Record<string, { reps: number; setType?: string }[]>) {
  const result = { weightUp: {} as Record<string, number[]>, weightDown: {} as Record<string, number[]> };
  for (const ex of exercises) {
    if (ex.repLabel && ex.repLabel !== "Reps") continue;
    const range = ex.reps.match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if (!range) continue;
    const low = Number(range[1]);
    const high = Number(range[2] || range[1]);
    const previous = sets[ex.id] || Object.entries(sets).find(([id]) => id.startsWith(`${ex.id}-`))?.[1] || [];
    previous.forEach((set, index) => {
      if ((set.setType ?? "working") !== "working") return;
      if (set.reps >= high) (result.weightUp[ex.id] ||= []).push(index);
      else if (set.reps > 0 && set.reps < low) (result.weightDown[ex.id] ||= []).push(index);
    });
  }
  return result;
}

export function saveSessionFeedback(userId: string, workoutId: string, sessionId: string, feedback: SessionFeedback) {
  localStorage.setItem(STORAGE_KEYS.workoutFeedback(userId, workoutId), JSON.stringify({ sessionId, ...feedback }));
}

export function readSessionFeedback(userId: string, workoutId: string, latest: { id: string; date: string } | null, now = new Date()): SessionFeedback {
  if (!latest) return emptySessionFeedback();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.workoutFeedback(userId, workoutId)) || "null");
    // Never fall back to another session, workout type, or user's feedback.
    if (!saved || saved.sessionId !== latest.id) return emptySessionFeedback();
    const thisWeek = startOfWeek(now, { weekStartsOn: 1 });
    const lastWeek = subWeeks(thisWeek, 1);
    const date = new Date(`${latest.date.slice(0, 10)}T12:00:00`);
    return {
      notes: date >= lastWeek && date < thisWeek ? saved.notes || {} : {},
      weightUp: saved.weightUp || {},
      weightDown: saved.weightDown || {},
    };
  } catch {
    return emptySessionFeedback();
  }
}