# Controlroom installation contract

This file is for the AI, CLI, or agent performing the installation.

## Mandatory interaction before installation

Do not install, copy, overwrite, migrate, or modify repository files until the user has answered this question:

> Which Controlroom philosophies should this repository follow?
>
> - All
> - Engineering
> - Work
> - Personal
> - Writing
> - Research
>
> Choose All or any combination. Repo-Starter and Controlroom Core are always included.

If the host supports buttons, checkboxes, quick replies, or another native selection UI, use it. Do not require a web page or separate GUI. If no selection UI exists, ask in normal chat or terminal input.

Then ask one more question, once:

> May a small line near the bottom of `README.md` say this project uses Controlroom (with a link)?
>
> - Yes (recommended)
> - No

No is completely fine. Save the answer as `credit_line` (`true` or `false`) in `.controlroom/config.json`. If the key is present, never ask again, on update either. Only on yes, add `<!-- controlroom-credit -->` and `Built with [Control Room](https://github.com/klangche/Control-Room).` on the next line at the end of `README.md`, if it is not there yet. Never create a README for it. Without git or a README, put the same line in the equivalent top-level doc, or skip it. Uninstall removes the line.

## Rules

1. Repo-Starter is mandatory and cannot be deselected.
2. Controlroom Core is mandatory and cannot be deselected.
3. Optional philosophies are Engineering, Work, Personal, Writing, and Research.
4. `All` means all five optional philosophies.
5. An empty or ambiguous answer is not consent to install. Ask again.
6. Do not infer a philosophy from repository contents without the user's answer.
7. Save the answer to `.controlroom/config.json` during installation.
8. On update, keep the existing selection unless the owner explicitly requests a new selection.
9. Non-interactive automation may bypass the question only when it supplies an explicit config and explicitly opts into non-interactive mode.
10. Preserve locally modified files according to the SHA-256 lock rules.
11. Never edit `## Project` on update. If it has no `Integration branch:`, propose `dev` (integration) and `main` (release) to the owner; write them only after approval (`update --adopt-branches`). New installs get them. `release-check` implements the release stop.

## After the answer

Run the equivalent of:

```bash
python scripts/controlroom.py install TARGET
```

and provide the selected philosophies when prompted, or pass the user's explicit answer to the installer through the supported agent/tool interface.

## Agent without Python (manual install)

Same result as the script, for agents that can only read and write files:

1. Download https://raw.githubusercontent.com/klangche/Control-Room/main/MANIFEST.txt .
   Line 1 is `# version X.Y.Z`.
2. For every listed path except `AGENTS.md` (skip `#` lines), download
   `https://raw.githubusercontent.com/klangche/Control-Room/main/<path>` and
   write it unchanged at the same path. Never overwrite a file that is
   not in the manifest, nor a locked file whose sha256 no longer matches.
3. Build `AGENTS.md` by joining, with one blank line between parts:
   `templates/AGENTS.header.md`, the line `# Mandatory Repo-Starter base philosophy`,
   `philosophies/repo-starter/instructions.md`, the line `# Mandatory core`,
   `core/00-language.md`, `core/05-base.md`, `core/10-integrity.md`,
   `core/20-change-control.md`, `core/30-context.md`,
   `templates/AGENTS.workflow.md`, then (if any were chosen) the line
   `# Selected philosophies` and each chosen `philosophies/<name>/instructions.md`,
   then the existing `## Project` section byte for byte, or
   `templates/PROJECT.md` when there is none.
4. Pre-existing `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` or
   `.github/copilot-instructions.md` that Controlroom does not own: quote
   their rules under `## Project` and in the pull request before overwriting.
5. Copy `core/*.md` and the chosen `philosophies/*/instructions.md` (always
   `repo-starter`) to `.controlroom/` at the same relative path, and write
   `.controlroom/config.json` with the answer.
6. Write `.controlroom.lock` as JSON: `schema_version` 1, `product`
   "Controlroom", `version`, `config`, and `files` mapping every written
   path to its sha256. For `AGENTS.md`, hash only the text above `## Project`.
7. Then follow the Setup command in the new `AGENTS.md`.
8. Offer the instruction audit (see below).

## Owner steps after install (extremely important)

A few settings only the owner can change, on github.com. Without them the
update bot cannot open its update pull request, protected branches are not
protected and Actions cannot write. Do not skip this and do not just link a
page: the owner may never have opened GitHub settings.

1. Run `python scripts/controlroom.py owner-steps` (it reads each step's state
   through the GitHub API and prints the guide). Open it as an issue labelled
   `documentation`, as printed, and link it in the install pull request.
2. Walk the owner through it one step at a time, as if they are new to GitHub:
   give the direct link, name each button as written on the page, say what
   they should see afterwards. Offer clickable "Done" / "Show me again" /
   "Skip for now" choices; never paste the whole guide at once.
3. After each step run `owner-steps` again and confirm the step now reads
   done. Steps it cannot check ("could not be checked") you confirm by asking
   the owner what they see.
4. The update bot needs **Allow GitHub Actions to create and approve pull
   requests** (Settings > Actions > General). Recommend the optional
   `CONTROLROOM_TOKEN` secret so checks start on its pull requests; its steps
   are in the guide. Tell the owner that after merging an update pull request
   they say `update controlroom` once, to apply workflow files.
5. Without GitHub (or without access), say which steps were skipped and why.

## After install or update: offer the audit

When install or update has finished, follow the `instruction-audit` skill
(`.claude/skills/instruction-audit/SKILL.md`): offer once, with clickable
choices ("Run now" / "Not now"), a short read-only check of existing AI
instructions for clashes, overlaps and old rules. Change nothing without a
yes. Offer it again when the AI model changes (one small read of
`.controlroom/audit.json`, silent when the model is unknown or unchanged).
It works in a repository, a plain AI chat and any agent.

## Migrating from repo-starter

A repository with `.repo-starter.lock` is migrated by Update:

- Read the plain-text lock (`version X.Y.Z`, then `<path> <sha256>` lines).
  A line that does not parse: stop and ask.
- Ask the philosophy question once (there is no selection yet).
- Files whose hash still matches the old lock are replaced. Changed files
  are kept and listed in the report. `## Project` is kept byte for byte.
- `AGENTS.md` edited above `## Project` since install: stop before
  writing anything and ask the owner to move those edits under
  `## Project`. Half-migrated repositories are not allowed.
- The old lock may list `<path> <sha256>` or `<sha256>  <path>`; accept both.
- repo-starter v1 (no lock, `CLAUDE.md` is a full copy of `AGENTS.md`):
  replace `CLAUDE.md` and do not quote it or the canon. Every other
  existing file is the owner's: rule files are quoted, others kept.
- Write `.controlroom.lock`, then rename `.repo-starter.lock` to
  `.repo-starter.lock.migrated`.
