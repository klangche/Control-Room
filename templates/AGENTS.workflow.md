# Controlroom additions to section 6

- Every non-release pull request adds one fragment `changes/<issue>-<slug>.md`
  (`Type:`, `Summary:`, `Breaking:`). Release notes are built from pull
  request titles and these fragments; release automation removes them.

# Pull request rules

- Every pull request targets the integration branch named in `## Project`
  (`Integration branch:`). If none is set, target `main`. The integration
  branch merges to the release branch (`Release branch:`, default `main`)
  at release. Never hard-code a branch name; read it from `## Project`.
- Open it ready, never draft, and only after the mandatory checks are green.
- Rebase on the integration branch and resolve conflicts before handoff. One change per pull
  request. Bump the version and add a fragment. State what was tested and
  what was not. With several open pull requests, state the merge order.
- Testable before merge: if the change is an app or anything the owner
  should try, CI runs on `pull_request` and uploads the build as an artifact
  (or a preview link). The pull request body starts with a `Testa här`
  section linking it (the Actions run's artifacts or the preview). Update it
  when CI finishes; mark ready only after that. If no artifact can be made,
  say why at the top and explain how to test. The owner must never have to
  merge just to test.
- Without git (AI chat): keep numbered versions with a changelog line and
  never overwrite the previous one, so a rollback is always possible. Show
  the test link or file first, together with the version.
- The agent does the work (default branch = integration branch, protection on
  integration and release branch requiring CI); the owner only approves. If impossible, guide and
  verify through the API.

# Release stop

- `Release after features: N` in `## Project` (default 5; 0 = off). Skipped
  when the integration and release branch are the same.
- Before opening a feature pull request (title `Added:`), run
  `python scripts/controlroom.py release-check` (or count the `Type: Added`
  fragments in `changes/` that are on the integration branch but not on the
  release branch). At or over N: do not start the feature. Stop, tell the
  owner, and propose a release pull request (integration to release, with
  its merge order) for the owner to approve.
- `Fixed:`, `Changed:` and `Security:` pull requests are never blocked.

# Branch settings on update

- An update never edits `## Project`. If it has no `Integration branch:`,
  behaviour stays as today (`main`) until the owner approves the proposed
  `Integration branch: dev`, `Release branch: main`, `Release after features: 5`
  (`update --adopt-branches` writes them). New installs get these values.
