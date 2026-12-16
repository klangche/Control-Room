# Controlroom additions to section 6

- Every non-release pull request adds one fragment `changes/<issue>-<slug>.md`
  (`Type:`, `Summary:`, `Breaking:`, optional `Bump: major|minor|patch`).
  Never edit the version in a pull request: the `version` workflow sets it
  after merge from the new fragments (default `Breaking: yes` = major,
  `Type: Added` = minor, else patch), commits `Version X.Y.Z`, tags
  `vX.Y.Z`, or opens a `Version X.Y.Z` pull request where the branch is
  protected. The version file is named in `.controlroom/version.json`
  (`{"file": "VERSION"}`; empty = off). Rollback: revert the version commit.
  Without git, each new numbered version carries its own version number.
  Release notes are built from pull
  request titles and these fragments; release automation removes them.

# Pull request rules

- Every pull request targets the integration branch named in `## Project`
  (`Integration branch:`). If none is set, target `main`. The integration
  branch merges to the release branch (`Release branch:`, default `main`)
  at release. Never hard-code a branch name; read it from `## Project`.
- Open it ready, never draft, and only after the mandatory checks are green.
- Rebase on the integration branch and resolve conflicts before handoff. One change per pull
  request. Add a fragment (never edit the version). State what was tested and
  what was not. With several open pull requests, state the merge order.
- Merge order is enforced: write `after #N` (or `depends on #N`) in the body
  for every pull request that must merge first. The `merge-order` check
  fails until each one is merged and is re-run when it merges. It is a
  required check, listed in the owner steps issue.
- A CI job that never got a runner is re-run automatically, up to 3 times
  (`retry-no-runner`, watched workflows in `.controlroom/ci.json`, default
  `["CI"]`). A real failure is never re-run.
- Steps only a person can do after a release are listed in
  `.controlroom/release-steps.json` (`{"steps": [{"title": "...", "url": "..."}]}`,
  edited by the owner; `## Project` stays untouched). Merging the release
  opens one issue with a direct link for each (`release-steps`).
- Head branches are deleted automatically after merge: a repository setting
  (`https://github.com/OWNER/REPO/settings`, Pull Requests, "Automatically
  delete head branches"). The owner steps issue lists it as a checkbox with
  this link. Never delete `main`, `dev` or the release branch.
- Testable before merge: if the change is an app or anything the owner
  should try, CI runs on `pull_request` and uploads the build as an artifact
  (or a preview link). The pull request body starts with a `Test here`
  section linking it (the Actions run's artifacts or the preview). Update it
  when CI finishes; mark ready only after that. If no artifact can be made,
  say why at the top and explain how to test. The owner must never have to
  merge just to test.
- Unsigned installer artifacts (`.msix`, `.msi`, `.exe`, `.dmg`, `.pkg` and
  similar) can be flagged by Chrome Safe Browsing ("contains malware",
  "suspicious site") even when clean: new, rarely downloaded, unsigned files
  score low, and GitHub serves Actions artifacts as `<name>.zip` from a blob
  host.
  1. Triage first. Did the build script, manifest, dependencies or
     third-party actions change since the last clean release? Is the size
     about the same as the previous one? Any unexpected binaries or scripts
     inside? If anything differs, stop and treat it as real. Write the
     triage in the pull request.
  2. Never tell humans to download installer artifacts in a browser. The
     `Test here` section (and any reminder or doc) gives
     `gh run download <run-id> -R <owner>/<repo> -n <artifact-name>` plus the
     SHA-256 instead of a link. The CLI is not subject to Safe Browsing.
     Other artifacts keep the browser link.
  3. Prefer a signed package when the project has a certificate. Unsigned is
     acceptable only when the store signs it.
  4. CI prints the SHA-256 of every artifact in the run summary
     (`sha256sum` into `$GITHUB_STEP_SUMMARY`).
  5. If a browser warns anyway: verify the hash, use Keep in Chrome's
     download list, and report the false positive at
     https://safebrowsing.google.com/safebrowsing/report_error/ and
     https://www.microsoft.com/wdsi/filesubmission.
  6. Never rename, password-zip or obfuscate the file to dodge the warning.
     It looks like malware and does not fix the cause.
- Screenshots: a pull request with a graphical change shows the changed
  views next to the integration branch's, as set by `type` in
  `.controlroom/screenshots.json` (`app`, `web`, `url`, `cli`, `none`,
  `custom`). The `pr-screenshots` workflow stores them on a `screenshots`
  branch and comments once, updated in place. The PR body says which type, or
  why none. A project with no visual output sets `none`. When CI cannot run
  (AI chat without git), the agent takes screenshots itself and shows them
  with the version.
- Without git (AI chat): keep numbered versions with a changelog line and
  never overwrite the previous one, so a rollback is always possible. Show
  the test link or file first, together with the version.
- The agent does the work (default branch = release branch, all pull requests
  target the integration branch, protection on integration and release branch
  requiring CI); the owner only approves. If impossible, guide and verify
  through the API.
- Setup step 3 above is amended: create the integration branch if it is
  missing, but the default branch stays the release branch (`main`). The
  default branch is what visitors, clones and the README reach; the
  integration branch is where work and betas happen.
- GitHub closes "Closes #N" issues only on a merge to the default branch. The
  `close-issues` workflow closes them on a merge to the integration branch.
- The `pr-target` workflow fails a pull request to the release branch unless
  it comes from the integration branch (the release) or is named `hotfix/...`.
  If it fails, change the base to the integration branch.
- Owner-only steps (repository settings, protection, default branch, secrets)
  always become one issue (label `documentation`), and the pull request links
  it. The issue is a foolproof guide, in English. Every step has: a direct
  link to the exact settings page; numbered clicks, each naming the button or
  field as it is written on screen; the exact text to type and the exact
  option to pick; what NOT to tick; and how to see that it worked. Before
  opening it, the agent checks through the API what is already done and marks
  those steps "done (checked)". What it cannot check is marked "could not be
  checked". The issue ends with "Done when ...". Never write only "go to
  Settings". `python scripts/controlroom.py update` prints the guide with
  `OWNER/REPO`, branch names and check names filled in from the repository.
  When the owner says the steps are done, the agent runs
  `python scripts/controlroom.py owner-steps` (exit 0 = every checkable step is
  done), updates each step's state in the issue, and closes the issue when
  all checkable steps pass; a step that cannot be checked is asked once.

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

# Focus mode

- Finish what is in progress before starting something new. At most one to
  two tasks are in progress at a time (the work-in-progress limit).
- A new idea or feature request while the limit is reached is not started.
  Park it in the idea bank, tell the owner in one line, and carry on.
- Idea bank: with git, GitHub issues labelled `idea`. Without git, the file
  `IDEABANK.md`. Each idea records its date and the pull request or version
  it came from. Duplicates are merged automatically.
- Go through the idea bank at each release (with the release stop) and when a
  task finishes, never continuously. Then merge duplicates, suggest combining
  related ideas, and suggest turning ideas into issues.
- When an idea competes with work in progress, ask with two clickable
  options: "Finish current work (recommended)" and "Prioritize the idea". The
  recommended option is always marked "(recommended)".

# MCP integrations (Code Mode)

- Token efficiency is a requirement. A new MCP integration uses Cloudflare
  Code Mode by default: the agent writes code against a TypeScript API
  generated from the MCP tools and runs it in a sandbox, so tool
  definitions and intermediate results stay out of the context. The MCP
  server stays underneath; only the way the agent calls it changes.
  Package: `@cloudflare/codemode` (experimental, check Cloudflare's docs
  before use).
- Exception: for 1-3 simple tools plain MCP calls are fine. The pull
  request says why.
- The pull request states roughly how many tokens are saved (tool
  definition tokens before vs after, plus a typical call chain), and how it
  was estimated.
- Never give the sandboxed code credentials; the connector holds them.

# Branch settings on update

- An update never edits `## Project`. If it has no `Integration branch:`,
  behaviour stays as today (`main`) until the owner approves the proposed
  `Integration branch: dev`, `Release branch: main`, `Release after features: 5`
  (`update --adopt-branches` writes them). New installs get these values.
- When `update` prints "Owner action needed" (the default branch is still the
  integration branch while the release branch differs), open that issue as
  printed, with its direct links, and link it in the update pull request.

# Post-merge update

- A pull request that needs a follow-up carries the label `follow-up` or the
  ticked box "Needs follow-up". When it merges, the `post-merge` workflow
  adds one line to the single open issue `Post-merge updates` (it opens it
  if none is open). Merging the release pull request closes that issue; when
  the integration and release branch are the same there is no release pull
  request, so the agent closes the issue after handling it. Without git, do
  the same check right after the owner approves a version.
- The agent checks whether the merge makes rules, memory notes, the
  `MANIFEST.txt` list or docs out of date, and fixes them in one follow-up
  pull request per release titled `Post-merge: ...` (a new numbered version without
  git). If nothing is out of date, comment why and close the issue.
- Updates are never made directly on the integration or release branch. The
  follow-up has a `changes/` fragment (the version follows after merge), so it is traceable
  and rolls back by reverting it.
- Rules the owner decided are changed only after the owner agrees. The agent
  records what was decided, it does not invent rules.
- The follow-up never triggers another follow-up.

# Update check

- The `update-check` workflow uses no AI and no tokens. Weekly, and when a
  release pull request opens, it compares the installed Controlroom with
  Controlroom `main` and keeps one rolling issue `Controlroom update
  available`. It flags minor and major versions and changed rules or
  philosophy text, and ignores other patch releases. Without git, compare the
  installed version with the latest once per release.
- Never update on your own. When the owner says `update controlroom` (also `update control room`, `update Control-Room`, `update ControlRoom`: ignore case, spaces and hyphens), run the
  update and close the issue in that pull request.

# README

- When a pull request adds or changes a feature, ask the owner once: "Rework the README (recommended)" or "Leave it". On yes, update the README in the same pull request. If the README is already correct, say so in the body.
- The top of the README always has the badge block below, adapted to the repository: replace `OWNER/REPO` and the branch names, drop badges that do not apply (no releases, no store, no downloads endpoint), and keep the rest. If the repository has no README, create one with this block.

```markdown
[![Latest release](https://img.shields.io/github/v/release/OWNER/REPO?sort=semver&display_name=tag&label=release&color=2ea44f)](https://github.com/OWNER/REPO/releases/latest)
[![Latest beta](https://img.shields.io/github/v/release/OWNER/REPO?include_prereleases&sort=semver&display_name=tag&label=beta&color=8957e5)](https://github.com/OWNER/REPO/releases)
[![Release build](https://img.shields.io/github/actions/workflow/status/OWNER/REPO/release.yml?label=release%20build&logo=githubactions&logoColor=white)](https://github.com/OWNER/REPO/actions/workflows/release.yml)
[![Downloads](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FOWNER%2FREPO%2Fdownloads%2Fbadge.json)](https://github.com/OWNER/REPO/releases)
<br>
[![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS-lightgrey)](#platforms)
[![Stack](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![Last commit](https://img.shields.io/github/last-commit/OWNER/REPO/dev?label=last%20commit)](https://github.com/OWNER/REPO/commits/dev)
[![License](https://img.shields.io/github/license/OWNER/REPO?color=blue)](LICENSE)

<!-- Store badge, only if the app is in a store: <a href="STORE_URL"><img src="STORE_BADGE_IMAGE_URL" alt="Get it from the store" width="200"></a> -->

[Download](https://github.com/OWNER/REPO/releases/latest) ·
[Documentation](docs/usage.md) ·
[Report an issue](https://github.com/OWNER/REPO/issues/new/choose)
```

- Badge names: release, beta, release build, downloads, platforms, stack, last commit, license, store, then the navigation links. Keep the order. Without git, show the block in the README file version like any other change.

# Commit credit

- Credit goes to whoever actually orchestrates the work: the person who asked
  for it and drives it in this session. That person is the git author of the
  agent's commits (`git commit --author "Name <id+login@users.noreply.github.com>"`);
  the agent is credited with a trailer `Co-authored-by: <agent name and noreply address>`.
  Never credit someone who did not request or drive the work.
- Take the orchestrator from the session (the requester's login, shown in the
  session context or `gh api user`). `Owner:` in `## Project` is only the
  fallback when the session names no one.
- GitHub counts a commit for a person when their email or noreply address is
  the author or in a `Co-authored-by` line. Use the noreply address
  (`<id>+<login>@users.noreply.github.com`), never a private email, unless
  they say otherwise.
- Do not rewrite history to change credit on existing commits; apply the rule
  to new commits only.
- Without git: each version's changelog line names the orchestrator as author
  and the AI as co-author.

# Code

- A data format that other code or people read (database, config, export)
  has a version `MAJOR.MINOR`. An addition that old readers can ignore is
  a minor version (6.1 -> 6.2). A removal, rename or change of meaning is a
  major version (6.x -> 7.0) in a new folder, with a migration. Do not make
  a new major for an addition.
