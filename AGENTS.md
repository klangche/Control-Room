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
Kept in the `pr-rules` skill (`.claude/skills/pr-rules/SKILL.md`) and loaded only when a pull request is opened, updated or reviewed, or when working without git. Read it before any pull request work. The installed text is `templates/AGENTS.workflow.md`.

## Token budget
- One thread or session per task or pull request. Start fresh or `/clear` between them.
- Keep `AGENTS.md`, `CLAUDE.md` and skill descriptions small: they are read on every turn. Put long or situational rules in a skill.
- Never put full CI logs, full diffs or big files in context. Use `grep` or a targeted read.
- Give subagents a narrow brief (the issue, the diff range, the question), not the full history.
- Compact earlier in long threads, and hand off near 60% of the context budget (`handoff` skill).

## Project` is only the fallback. History is never rewritten. Without git, the changelog line names both. See `templates/AGENTS.workflow.md`.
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
