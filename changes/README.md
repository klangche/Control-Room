# Change fragments

Every non-release pull request adds one file named `<issue>-<slug>.md` containing:

```markdown
Type: Added|Changed|Fixed|Removed|Security
Summary: One release-note sentence
Breaking: yes|no
Bump: major|minor|patch|none   (optional; none = no version, no beta, e.g. docs only)
```

Pull requests never edit the version. After a merge the `version` workflow takes the highest bump of the new fragments (`Bump:` wins; else `Breaking: yes` is major, `Type: Added` is minor, anything else is patch; `Bump: none` fragments are ignored, and no version is made when all are none), writes the version, commits `Version X.Y.Z` and tags `vX.Y.Z`.

Release automation collects and removes released fragments.
