# Code0 Usage Log


## Task 1: Reviewing the data model's validation
- **What I asked Code0:** Review my Application model and suggest validation improvements.
- **How it helped:** It confirmed the existing rules (required fields, enum, length limits) and suggested a future-date check on appliedDate, making status required, a compound index, and freezing the STATUSES array. It also flagged that update queries need `runValidators: true`.
- **What I verified myself:** I checked that `default` does not apply when status is explicitly `null`, so making it required is a real fix. I rejected `minlength: 1` because `trim` + `required` already rejects whitespace-only input (tested in Phase 2). I rejected the `user` reference because the app has no authentication.
- **Final outcome:** Added 4 of the suggestions to the model and noted `runValidators` for the update API. Skipped the rest as redundant or out of scope.
- **Screenshot:** screenshots/code0-task1.png