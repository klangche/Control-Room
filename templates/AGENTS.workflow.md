# Controlroom additions to section 6

- Every non-release pull request adds one fragment `changes/<issue>-<slug>.md`
  (`Type:`, `Summary:`, `Breaking:`). Release notes are built from pull
  request titles and these fragments; release automation removes them.

# Pull request rules

- Every pull request targets `dev`; `dev` merges to `main` at release.
- Open it ready, never draft, and only after the mandatory checks are green.
- Rebase on `dev` and resolve conflicts before handoff. One change per pull
  request. Bump the version and add a fragment. State what was tested and
  what was not. With several open pull requests, state the merge order.
- Without git (AI chat): keep numbered versions with a changelog line and
  never overwrite the previous one, so a rollback is always possible.
- The agent does the work (default branch `dev`, protection on `dev` and
  `main` requiring CI); the owner only approves. If impossible, guide and
  verify through the API.
