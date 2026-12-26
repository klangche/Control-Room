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
- Open it ready, never draft. Tell the owner to merge only when the mandatory checks are green.
- Merge the integration branch into your branch (no rebase, no force push) and resolve conflicts before handoff. One change per pull
  request. Add a fragment (never edit the version). State what was tested and
  what was not. With several open pull requests, state the merge order.
- Merge order is enforced: write `after #N` (or `depends on #N`) in the body
  for every pull request that must merge first. The `merge-order` check
  fails until each one is merged and is re-run when it merges. It is a
  required check, listed in the owner steps issue.
- Number every pull request in merge order: with several open, each body
  has a line `Merge order: N of M` (1 merges first) and the title carries
  `[N/M]` right after the release prefix, e.g. `Fixed: [1/6] ...`, so the
  prefix stays first. A pull request that must not merge yet carries
  `[HOLD]` instead and the line `Do not merge (on hold).` in the body.
  Renumber all open pull requests when one is added or merges. The
  `merge-order` check fails when the line or the title tag is missing or
  they disagree.
- Load the `pr-rules` skill when you open or update a pull request (CI retry, release steps, owner-only steps issue, no git), and `pr-artifacts` for test links, installers, screenshots and skipping needless runs.

# Rules in skills

- Update and branch settings, post-merge follow-up and the update check: `release-flow` skill. Load it at a release, after a merge, or when the owner says `update controlroom`.
- Before a feature pull request (title `Added:`), run `python scripts/controlroom.py release-check`: at or over `Release after features: N` in `## Project`, stop and propose a release. Full rules: `release-flow` skill.
- Finish what is in progress; at most one to two tasks. Park new ideas in the idea bank and ask "Finish current work (recommended)" or "Prioritize the idea". Full rules: `focus-mode` skill.
- New MCP integrations use Cloudflare Code Mode by default; the pull request states the token savings. Full rules: `mcp-code-mode` skill.
- When a pull request adds or changes a feature, ask "Rework the README (recommended)" or "Leave it". Keep the standard badge block at the top. Full rules: `readme-badges` skill.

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
