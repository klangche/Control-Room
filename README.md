# Control Room

Control Room (the `controlroom` command and `.controlroom/` folder keep their names) is an operating model for repositories worked on by humans and AI agents. It installs one canonical `AGENTS.md`, skills and CI workflows into a repository, so every agent follows the same rules for planning, branches, pull requests, review, testing and release. It is the successor to [repo-starter](https://github.com/klangche/repo-starter), which stays its mandatory base.

The principle: the agent does the work, the owner only approves.

## Use it

Paste one of these into any AI agent connected to your repository (Claude Code, Copilot, Codex, Gemini CLI, Cursor, or any agent that can read a file):

```text
Install Control Room from https://github.com/klangche/Control-Room in this repository.
```

```text
update controlroom
```

```text
Uninstall controlroom
```

The agent asks which philosophies the repository should follow before it changes anything, and waits for the answer. After installing, the agent also walks you through the few GitHub settings only you can change (Settings > Actions > General: let Actions write and "Allow GitHub Actions to create and approve pull requests"; optional `CONTROLROOM_TOKEN` secret; branch protection), one click at a time with direct links, and checks each step afterwards. This is what lets the update bot open its update as a pull request. The full contract is in [INSTALL.md](INSTALL.md). Without an agent, use the CLI (Python 3.10+, standard library only):

```bash
python scripts/controlroom.py install TARGET    # asks first
python scripts/controlroom.py update TARGET     # keeps the current selection
python scripts/controlroom.py validate TARGET
python scripts/controlroom.py uninstall TARGET
```

## What it does

- **Philosophies.** Repo-Starter and Controlroom Core are always installed. Engineering, Work, Personal, Writing and Research are optional and chosen at install time.
- **One canon.** The generated `AGENTS.md` is what every agent reads. `CLAUDE.md`, `GEMINI.md` and `.github/copilot-instructions.md` are thin pointers to it. Existing rules in those files are moved under `## Project`, never lost. For GitHub Copilot, install and update also generate `.github/instructions/controlroom.instructions.md` from your chosen philosophies and every skill in `.claude/skills/` (hand-added ones included); keep your own Copilot rules in other files under `.github/instructions/`, which Controlroom never touches.
- **Pull request workflow.** One change per pull request, opened ready (never draft) and merged only when checks are green, with the target merged in (no rebase), with a `changes/` fragment (the version is set automatically after merge, never edited by hand), a statement of what was and was not tested, and the merge order when several are open.
- **Automatic versions.** A pull request only adds a `changes/` fragment, with an optional `Bump: major|minor|patch|none` line (`none` makes no version and no beta, for docs-only changes). After merge the zero-token `version` workflow computes the next version, commits `Version X.Y.Z` and tags it, so parallel pull requests never conflict on the version. `.controlroom/version.json` names the version file; empty means off.
- **Zero-token update check.** A scheduled workflow compares the installed version with this repository and keeps one rolling issue when a newer release waits. Each week the same workflow also prepares the update as a pull request that closes that issue (target: the integration branch), so you only review and merge. Workflow files are left for `update controlroom` (a bot token cannot push them), and checks start on the bot's pull request only with a `CONTROLROOM_TOKEN` secret. It needs Settings > Actions > General > "Allow GitHub Actions to create and approve pull requests"; without it the issue works as before. Tell the agent `update controlroom` (any case, with or without space or hyphen) to apply it yourself.
- **Numbered merge order.** With several pull requests open, each says `Merge order: N of M` and its title carries `[N/M]` after the prefix (`[HOLD]` when it must not merge yet); the `merge-order` check fails without them and re-runs on every merge. CI cancels superseded runs.
- **Test before merge.** CI uploads build artifacts and, for graphical changes, screenshots, linked at the top of the pull request.
- **Unsigned installers.** Browsers may flag clean, unsigned `.msix`, `.msi`, `.exe`, `.dmg` artifacts. The `Test here` section then gives `gh run download` plus the SHA-256 instead of a browser link, after a triage that the build did not change.
- **Design layer.** Optional rules for trying a new look on a `design` branch as a separate UI layer, with fixed status colors (`palette.py generate --status fixed`).
- **Screenshots for any project.** `.controlroom/screenshots.json` sets one `type`: `app` (each target's command on its own OS writes a PNG to `$OUT`; pictures are stored as lossless WebP), `web` (build, start, Playwright), `url` (Playwright against a preview URL; a `paths` entry may be `{path, name, selector, click}` so the shot is cropped to the changed dialog, panel or component instead of the whole window), `cli` (terminal output as text), `none` (no visual output) or `custom` (the repo keeps its own flow). Pushes to the integration and release branch store baselines on a `screenshots` branch; one comment per pull request, updated in place, shows the shots next to the baseline. Fork pull requests are skipped, closed ones are removed, the branch keeps at most 30 pull request folders and 100 commits, `.png`, `.webp` and `.gif` show as pictures, and docs, changelog and Controlroom files take no pictures by default (`ignore` adds more, `only_if_changed` limits to chosen paths). Sizes follow the scenario: full views are drawn for a 1440 wide display and saved at 2560x1440 pixels, a cropped dialog or panel is sharp at double scale, and `"size": "mobile"` on a `paths` entry or app target shoots at phone size when the mobile layout changes. A `sizes` setting (`{name: {width, height, scale}}`) overrides or adds sizes; an app target's command gets `$SHOT_WIDTH`, `$SHOT_HEIGHT` and `$SHOT_SCALE`. For `app`, an optional `motion` setting (`when` paths, `fps`) lets the target write frames to `$MOTION_DIR`, which become an animated WebP when a pull request changes something that moves. Needs Actions write permission. Without the file nothing runs; `update controlroom` asks once whether to write `custom` (the repo keeps its own flow, untouched) or `none`.
- **Focus mode.** At most one or two tasks in progress; new ideas go to an idea bank and are reviewed at release.
- **Context budget.** The installed `AGENTS.md` stays small: the pull request details, release flow, focus mode, MCP and README rules are on-demand skills (only their descriptions are always loaded), and `self-test` caps the size. A core rule asks for one issue per session with a handoff, small tool output, narrow subagent briefs and a `Tokens: ~X (ccusage)` line in pull request bodies.
- **Skills and review.** Portable skills (listed under [Skills](#skills), loaded only when needed) plus an independent `code-reviewer` subagent. The design skills include motion rules and a no-emojis rule (icons and symbols are allowed).
- **README upkeep.** When a pull request adds or changes a feature, the agent asks whether to rework the README, and the README always carries a standard badge block (release, beta, release build, downloads, platforms, stack, last commit, license, store, links), adapted per repository. The template is in `templates/AGENTS.workflow.md`.
- **Owner-step guides.** The agent sets the default branch and branch protection only after your clear yes for each change. Other steps only the owner can do (branch ruleset, auto-delete head branches, Actions permissions) become one click-by-click issue with direct links, exact text to type and options to pick or leave unticked. `update` checks each step through the GitHub API and marks it done, open, or could not be checked. `owner-steps` re-verifies them afterwards so the agent can update and close the issue.
- **Safe lifecycle.** Install, update and uninstall are tracked by a sha256 lock file and never delete or overwrite files the owner edited.
- **Language.** All repository content is English. The user may talk to the agent in any language.

## Skills

Every skill lives in `.claude/skills/<name>/` and loads only when its description matches the task. Skills added in full from another repository are linked; all others have one line. This list is kept complete: every pull request that adds or changes a skill updates it, and `self-test` fails when one is missing. Install and update also generate `.controlroom/FUNCTIONS.md` in the target: the same skills as a name-and-description table (for example "grill me"), never auto-loaded, so it costs no tokens.

**Planning and process**

- `planning`: plan a goal or task before any code.
- `grill-me`: stress-test a plan by interviewing the owner in rounds.
- `to-tickets`: break an approved plan into issues that declare what blocks them.
- `focus-mode`: work-in-progress limit and idea bank.
- `handoff`: write or read a handoff so the next agent starts small.
- `icm-architect`: structure a process or folder so folders carry the agent architecture.

**Build and quality**

- `ponytail`: the smallest change that fully solves the task.
- `tdd`: test-driven development for checkable behavior.
- `debugging`: diagnose before fixing.
- `review-pr`: review a branch or pull request.
- `writing-for-agents`: rules for documents agents read.
- `mcp-code-mode`: rules for adding an MCP integration (Code Mode by default).
- `security-check`: opt-in security check of the owner's project after a release.
- `instruction-audit`: opt-in audit of existing AI instructions (clashes, duplicates, old rules) offered after install, update or a model change.

**Pull requests and release**

- `pr-rules`: pull request mechanics, branch targets, CI retry, no-git versioning, when to use the `critical` label.
- `pr-artifacts`: test links, unsigned installer artifacts, screenshots (lossless WebP) and skipping needless CI runs.
- `release-flow`: release stop, post-merge follow-up and update check.
- `readme-badges`: README upkeep and the standard badge block.

**Design and documents**

- `apple-design`: interface design in Apple HIG style, tuned for professional tools.
- `design-system`: palette, corner radii, design card, design layer and opt-in neumorphic light and shadow.
- `diagrams`: one self-contained HTML diagram styled from the design tokens.
- `markitdown`: convert PDF, Office, HTML and other documents to Markdown before reading.

**Chat style**

- `laconic`: optional terse replies, only on request.

## Name and repository

The project is called Control Room and lives at https://github.com/klangche/Control-Room. It was renamed from `klangche/Controlroom`; old web, `git` and API URLs redirect, but every reference here uses the new name. The `controlroom` command, the `.controlroom/` folder, config keys and `update controlroom` keep their names, so installed repositories keep working.

## How it is built

```text
AGENTS.md          Rules for contributors to Controlroom itself
core/              Mandatory Controlroom Core
philosophies/      repo-starter (base), engineering, work, personal, writing, research
templates/         Text used to generate the installed AGENTS.md
.claude/           Skills and subagent installed into targets
.github/           Workflows installed into targets, and Controlroom's own CI
scripts/           controlroom.py, the reference implementation
MANIFEST.txt       Files installed into a target; line 1 is the version (set by the version workflow)
changes/           One change fragment per pull request
```

`MANIFEST.txt` lists what is installed. This README, `BUILD.md`, `STATUS.md`, `VERSIONS.md` and `languages.csv` describe Controlroom itself and are never installed.

## Contributing to Controlroom

Pull requests target `main` and follow `AGENTS.md`. Before handing over, run:

```bash
python scripts/controlroom.py self-test
python scripts/controlroom.py parity <repo-starter checkout>
```

### Versions

Pull requests never edit the version, so parallel pull requests cannot conflict on it. Each adds a `changes/` fragment with an optional `Bump: major|minor|patch` line. After merge the `version` workflow (no AI) writes the next version, commits `Version X.Y.Z` and tags `vX.Y.Z`; where the branch is protected it opens that commit as a pull request. `python scripts/controlroom.py version-check <base>` (CI) fails a pull request that edits the version. Rollback: revert the version commit and delete the tag. Installed repositories name their version file in `.controlroom/version.json`; `update controlroom` adds it and the workflow.

### Keeping this README current

The README must describe the current rules and features. CI enforces it:

- `python scripts/controlroom.py readme-check <base>` fails a pull request that changes `AGENTS.md`, `MANIFEST.txt`, `core/`, `philosophies/`, `contexts/`, `templates/`, `.claude/`, `.github/workflows/` or `scripts/controlroom.py` without also changing `README.md`.
- If the README is already correct, add the line `README: unchanged` to the pull request's `changes/` fragment to acknowledge the check.
- `self-test` fails if the README is missing, is listed in `MANIFEST.txt`, or omits a philosophy.

## Credits

GitHub projects and tips are credited by repository. The rest is the owner's own knowledge and philosophies and is credited to no outside source.

- Andrej Karpathy-style agent guidelines: https://github.com/forrestchang/andrej-karpathy-skills/blob/main/CLAUDE.md
- Superpowers by Jesse Vincent (MIT): https://github.com/obra/superpowers
- Ponytail by DietrichGebert (MIT): https://github.com/DietrichGebert/ponytail
- laconic by Gabriel Barberini (MIT): https://github.com/GabrielBarberini/laconic
- MarkItDown by Microsoft (MIT): https://github.com/microsoft/markitdown
- apple-design-skill by Peilin Wu (MIT): https://github.com/dickwu/apple-design-skill
- mattpocock/skills by Matt Pocock (MIT), source of grill-me, to-tickets and writing-for-agents: https://github.com/mattpocock/skills
- antialgorithm by mankidev (MIT), optional, not bundled; install it separately if you want it: https://github.com/mankidev/antialgorithm
- icm-architect by RinDig (MIT): https://github.com/RinDig/icm-architect
- ui-neumorphism by AKAspanion (MIT), reference for the opt-in light and depth rules: https://github.com/AKAspanion/ui-neumorphism
- Claude-BugHunter by elementalsouls (MIT, CC BY 4.0), used by security-check: https://github.com/elementalsouls/Claude-BugHunter
- repo-starter by klangche, the mandatory base: https://github.com/klangche/repo-starter
