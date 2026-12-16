# AGENTS.md

Canonical instructions for contributors to Controlroom itself.

## Language
Everything is written in English, including replies, code, comments, commits, pull requests, documentation, file names, logs, and templates.
No Swedish or other non-English text may appear anywhere in the repository, including UI strings, labels, quoted button text, and examples. `python scripts/controlroom.py self-test` (run by CI) fails on Swedish letters or common Swedish words.

## Product invariant
Controlroom must preserve the complete Repo-Starter lifecycle while adding pre-install philosophy selection. Repo-Starter is the mandatory base philosophy. Controlroom Core is mandatory. The installing AI, CLI, or agent must ask the user which optional philosophies to follow before changing the target repository. Installation must not begin until the user answers. Native clickable choices should be used when the host supports them; otherwise ask in chat or the terminal.

## Change rules
- Keep selection modules independent and composable.
- `scripts/controlroom.py` is the reference implementation for configure, install, update, uninstall, and validate.
- Updating generated behavior requires updating templates, tests, `MANIFEST.txt`, and documentation together.
- Never delete an edited target file during update or uninstall.
- Validate with `python scripts/controlroom.py self-test` and `python scripts/controlroom.py parity <repo-starter checkout>` before claiming completion.
- Nothing from repo-starter may be dropped: every repo-starter manifest file stays in `MANIFEST.txt`, and its AGENTS.md sections 0-12 stay verbatim in `philosophies/repo-starter/instructions.md`. `parity` enforces both.
- Never edit line 1 of `MANIFEST.txt` (the version) in a pull request. Add a `changes/` fragment instead, with an optional `Bump: major|minor|patch` line; the `version` workflow sets the version after merge and `version-check` fails a pull request that edits it.
- Must work for every agent: canon in `AGENTS.md`, thin pointers only (`CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`), skills as plain files. Install must also work for an agent without Python (`INSTALL.md`).

## Principle: the agent does the work, the owner only approves
Do everything for the owner: settings, branches, protection, files. The owner only clicks OK or approves. If an action is impossible from here (for example repository settings are blocked), do not hand over a bare to-do: guide step by step with direct links, then verify the result yourself through the API and confirm what is and is not set.

## Workflow
Controlroom is a framework installed into other repositories. Its own repository has no `dev` branch: pull requests target `main` directly, are rebased, open as ready (never draft), only after the mandatory checks are green, one change each, with a `changes/` fragment (no version edit), a body that states what was tested and not, and the merge order when several are open. Never push to `main`. Every pull request here also updates `README.md` (CI `readme-check`). Credits in the README and docs name GitHub repositories only; the rest is the owner's own knowledge and philosophies and is never credited to an outside source.

The rules below are what Controlroom installs and enforces in repositories that use it. See `templates/AGENTS.workflow.md` for the installed text. Use plan issues, one issue/branch/pull request per step, change fragments, independent review, `dev` for beta, and `main` for releases.

### Pull request rules for installing repositories
- Every pull request targets `dev`. `dev` merges to `main` only at release. Never push to `main` or `dev`.
- Open it ready for review, never as a draft. Mark it ready only after the mandatory checks are green.
- Rebase on `dev` and resolve conflicts before handing over.
- One pull request per change, no side changes.
- Every pull request adds a `changes/` fragment and never edits the version. The fragment declares the bump (`Bump: major|minor|patch`; default: `Breaking: yes` = major, `Type: Added` = minor, else patch). The `version` workflow (no AI) computes the next version after merge from the new fragments, commits `Version X.Y.Z` and tags `vX.Y.Z` (or opens a `Version X.Y.Z` pull request where the branch is protected). The version file is named in `.controlroom/version.json`; empty means off. Rollback: revert the version commit.
- The body states what was tested and what was not.
- Testable before merge: if the owner should try the change (an app), CI runs on `pull_request` and uploads build artifacts. The body starts with a `Test here` section linking them (the Actions run's artifacts or a preview link), updated when CI finishes; mark ready only after that. If no artifact can be made, say why at the top and explain how to test. The owner never has to merge just to test.
- Unsigned installer artifacts (`.msix`, `.msi`, `.exe`, `.dmg`, `.pkg` and similar): Chrome Safe Browsing may flag them as malware although they are clean. Triage first: did the build script, manifest, dependencies or third-party actions change since the last clean release, is the size about the same, is anything unexpected inside? If anything differs, treat it as real. Never tell people to download them in a browser: the `Test here` section gives `gh run download <run-id> -R <owner>/<repo> -n <artifact>` plus the SHA-256 (other artifacts keep the browser link). Prefer a signed package when a certificate exists. CI prints the SHA-256 of every artifact in the run summary. If a browser warns anyway: verify the hash, use Keep in the download list, report the false positive (https://safebrowsing.google.com/safebrowsing/report_error/, https://www.microsoft.com/wdsi/filesubmission). Never rename, password-zip or obfuscate the file to dodge the warning. See `templates/AGENTS.workflow.md`.
- Screenshots: a pull request with a graphical change shows the changed views next to the integration branch's, as set by `type` in `.controlroom/screenshots.json` (`app`, `web`, `url`, `cli`, `none`, `custom`). The `pr-screenshots` workflow stores them on a `screenshots` branch and comments once, updated in place. The PR body says which type, or why none. A project with no visual output sets `none`. If CI cannot run (e.g. plain AI chat without git), the agent captures and shows the screenshots itself. See `templates/AGENTS.workflow.md`.
- When several pull requests are open, tell the owner the merge order and what depends on what. Write `after #N` in the body for each pull request that must merge first; the `merge-order` check enforces it.
- Focus mode: at most one to two tasks in progress; new ideas go to the idea bank (GitHub issues labelled `idea`, or `IDEABANK.md` without git) with date and source. Review it at each release and when a task finishes: merge duplicates, suggest combining, suggest issues. Ask "Finish current work (recommended)" or "Prioritize the idea". See `templates/AGENTS.workflow.md`.
- MCP integrations: new ones use Cloudflare Code Mode by default (MCP server stays underneath); plain MCP is fine for 1-3 simple tools if the pull request says why; the pull request states roughly how many tokens are saved. See `templates/AGENTS.workflow.md`.
- Post-merge update: a merged pull request labelled `follow-up` (or with the ticked box "Needs follow-up") adds a line to the one rolling issue `Post-merge updates`; the agent updates rules, memory and docs in one follow-up pull request per release (`Post-merge: ...`) with a `changes/` fragment, never directly on a protected branch, and never changing owner-decided rules without agreement. See `templates/AGENTS.workflow.md`.
- A CI job that never got a runner is re-run automatically, up to 3 times. A real failure is never re-run.
- Steps only a person can do after a release are listed in `.controlroom/release-steps.json`. Merging the release opens one issue with a direct link for each.
- Head branches are deleted automatically after merge (repository setting, listed with a direct link in the owner steps issue). Never delete `main`, `dev` or the release branch.
- Data formats that others read (database, config, export) have a version `MAJOR.MINOR`: an addition old readers can ignore is a minor version; a removal, rename or change of meaning is a new major in a new folder, with a migration. See `templates/AGENTS.workflow.md`.
- Commit credit: whoever orchestrates the work (the requester driving the session) is the commit author and the AI is a `Co-authored-by` trailer; `Owner:` in `## Project` is only the fallback. History is never rewritten. Without git, the changelog line names both. See `templates/AGENTS.workflow.md`.
- README: when a pull request adds or changes a feature, ask "Rework the README (recommended)" or "Leave it", and keep the standard badge block at the top of the README (release, beta, release build, downloads, platforms, stack, last commit, license, store, links). See `templates/AGENTS.workflow.md`.
- Discuss with the owner before changing these rules.
- Required settings: default branch `main` (the release branch; pull requests still target `dev`); protection on `dev` and `main` requiring the CI check. Controlroom sets them for the owner, or guides and verifies read-only: `gh api repos/<owner>/<repo> --jq .default_branch` and `gh api repos/<owner>/<repo>/branches/<branch>/protection --jq .required_status_checks.contexts`.

### Without git (AI chat, no repository)
In an installing project without git, the same rules apply in an equivalent form:
- Every change is one numbered version of the file (`name.v3.md`); the previous version is kept, never overwritten. Rolling back means restoring a kept version.
- Show the test link or file first, together with the version.
- Each version carries a version number and a changelog line (what changed, what was tested, what was not).
- Stay on one stable version until the owner approves the next; announce which versions depend on which.
- Before replacing anything, say what will change and how to roll it back.

## Project
- Owner: Linus <12443831+klangche@users.noreply.github.com>
- Integration branch: main
- Release branch: main
- Goal: Replace Repo-Starter with a context-selectable operating model for human and AI-assisted repositories.
- Users: Developers, knowledge workers, and personal project owners.
- Platforms: Windows, macOS, and Linux with Python 3.10+.
- Stack: Markdown, JSON, HTML/CSS/JavaScript, and Python standard library.
