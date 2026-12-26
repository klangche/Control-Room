Type: Fixed
Summary: retry-no-runner now also re-runs a run once when GitHub's own annotation shows a lost runner or a failed "Set up job", matches workflow names case-insensitively (the "ci" workflow was never matched) and lists the watched workflows in the trigger instead of an unsupported wildcard. Real build and test failures are never re-run.
Breaking: no
README: unchanged
