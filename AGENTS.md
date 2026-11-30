# Project instructions

## Version every pull request

Every PR must declare a project version in `x.y.z` format, including documentation-only PRs.

- `VERSION` is the source of truth. Start at `0.1.0` in PR #4.
- Every new PR increments only the patch (`z`), including features, fixes, maintenance, and documentation. Change the minor (`y`) or major (`x`) only when the user explicitly requests it. Reset lower components when making a requested minor or major increment.
- Assign one version per PR; follow-up commits within the same PR keep that version unless the user explicitly requests a version change.
- Before merge, reconcile with the latest main branch so different PRs do not release the same version.
- Keep the homepage `application-version` meta tag and visible footer version synchronized with `VERSION`.
- Include `vX.Y.Z` in the PR title and identify the version in its description.
- A PR version does not mean production has been deployed. Report deployment separately.
