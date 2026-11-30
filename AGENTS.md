# Project instructions

## Version every pull request

Every PR must declare a project version in `x.y.z` format, including documentation-only PRs.

- `VERSION` is the current number. `versions.json` is the history, and its newest entry must equal `VERSION`. Start at `0.1.0` in PR #4.
- Every new PR increments only the patch (`z`), including features, fixes, maintenance, and documentation. Change minor (`y`) or major (`x`) only when explicitly requested by the user.
- Assign one version per PR; follow-up commits keep the same version unless the user explicitly requests a version change.
- Before merge, reconcile with the latest main branch so different PRs do not release the same version.
- Keep the homepage `application-version` meta tag and visible footer version synchronized with `VERSION`.
- Include `vX.Y.Z` in the PR title and identify the version in its description.
- A PR version does not mean production has been deployed. Report deployment separately.
- Versioning rules for contributors are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Social and media

Posting, cross-posting, or adding a channel for 众生 / 8bv.world follows [docs/PUBLISHING.md](docs/PUBLISHING.md). Append each post to [docs/publishing-log.md](docs/publishing-log.md). Do not write passwords or secrets into the repo.
