Type: Changed
Summary: Pull requests no longer edit the version, so parallel pull requests cannot conflict on it. A fragment in changes/ declares the bump (optional Bump line); a zero-token version workflow sets the next version after merge, commits it and tags it. CI fails a pull request that edits the version. update controlroom adds the workflow and .controlroom/version.json.
Breaking: no
Bump: minor
