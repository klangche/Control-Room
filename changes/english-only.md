Type: Changed
Summary: Removed all Swedish from Controlroom (PR section "Test here", pr-screenshots comment, label `idea`, "Finish current work (recommended)" / "Prioritize the idea") and added an English-only check to the self-test that CI runs. Migration: repos that created the label `idé` should rename it to `idea` (gh label edit "idé" --name idea).
Breaking: no
