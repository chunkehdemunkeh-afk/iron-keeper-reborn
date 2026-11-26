# Architecture rules
- Store exercise feedback as a user/workout-scoped snapshot tied to the successfully saved history ID; reject mismatched snapshots so notes and weight reminders cannot leak across sessions.
- Keep prior-session feedback separate from the current draft's feedback so finishing a session replaces reminders rather than accumulating them.