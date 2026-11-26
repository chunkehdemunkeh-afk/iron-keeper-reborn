# Session feedback rule audit

Rule: previous notes come only from last week's latest completed session of the same workout type, and stay blank when that session has no notes. Weight reminders reflect only the latest completed matching session, not accumulated sessions. Current draft notes must survive resuming that draft.

Read and checked:
- WorkoutSession preview: old local reminders accumulated into current-session state. Now derived from only the latest matching session before older exercise-history fallbacks.
- WorkoutSession exercise notes: unscoped undated local notes could outlive their session. Now checked against a user/workout-scoped successful history ID and the previous Monday–Sunday week; blank when absent or stale.
- Live progression banner and progression hooks: previous pending increases could survive a later non-qualifying session. Evaluator now replaces pending recommendations, and the banner is gated by the latest matching workout's qualifying sets.
- Local autosave, cloud workout draft backup and resume: preserve current-session notes separately; previous reminders no longer enter that state. No historical draft records rewritten.
- Workout cloud save: replaces feedback only after session and sets save successfully, including an empty note snapshot. Stored locally as before; cross-device exercise-note sync is not added.
- WorkoutBuilder and custom-workout cloud backup: notes here are permanent routine instructions, not carried session notes. Left unchanged.
- Workout history cards: historical session notes and routine instructions are not active-session feedback. Left unchanged.
- Sessions and Today: no separate exercise-note or weight-reminder renderer.
- Progression migration: stores a single pending recommendation per user/exercise; only the timestamp trigger runs in SQL. No SQL job accumulates reminders. No migration or permission change needed.
- Library, builder search and live add/swap pool: use the shared library. Added two missing movements and retained existing unassisted pull-ups without ID changes.

Verification: regression tests and browser checks use isolated local/demo data. Signed-in account verification is unavailable because this project's external Supabase does not support a minted test session.