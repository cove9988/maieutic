# Maieutic · The Scripture of Many Voices

If machines learn from our words, our voices, what we see, what we know, and what we notice, who gets to say yes, say no, or change their mind? Maieutic is a multilingual faith text that asks what people owe one another as they build systems that learn from human experience. One distinction runs throughout: sharing a story is not consent to train on it.

**Read:** [English](./maieutic.html) · [中文](./maieutic_zh.html) · [Multilingual glossary](./glossary.html) · [Version history](./history.html) · [English PDF](./maieutic_en.pdf) · [Chinese PDF](./maieutic.pdf)

To read offline, clone or download the repository and open either HTML edition in a browser. No build or dependencies. Both editions use the same verse anchors, so `#volume-5-chapter-2-v8` points to the same passage in each. A verse anchor on the site root opens the English edition at that passage.

**On the web:** Two hosts serve the files on `main`. There is no build.

GitHub Pages serves the repository root. `.nojekyll` publishes the files as they are, and `index.html` is the entry. The repository has no `CNAME`, so Pages does not attach a custom domain. The Pages site is [cove9988.github.io/maieutic](https://cove9988.github.io/maieutic/). To turn it on: Settings → Pages → Deploy from a branch, branch `main`, folder `/ (root)`. Free-plan Pages requires a public repository.

[8bv.world](https://8bv.world/) is separate from Pages. The domain uses Hostinger's nameservers, and `187.77.140.35` (`srv2133536.hstgr.cloud`) answers with Caddy. The response header `x-maieutic-revision` is the current `main` commit. Nothing in this repository deploys that host. A commit is visible there when that host updates to the new `main`.

**Contribute:** Open an issue with a verse anchor and your question, or propose a wording or translation change in a pull request. Version rules for a pull request are in [CONTRIBUTING.md](./CONTRIBUTING.md). For technical work, start with the [public ledger proposal](./TODO.md).

## Versions

The public history is [history.html](./history.html). The current number is also in the footer. [`VERSION`](./VERSION) is that number on one line. [`versions.json`](./versions.json) is the source of the bilingual notes. [`CHANGELOG.md`](./CHANGELOG.md), `history.html`, [`assets/history.json`](./assets/history.json), and `VERSION` are generated. Do not edit them by hand.

Numbers are `MAJOR.MINOR.PATCH`. **Every pull request bumps the patch number by one.** A scripture correction and a site change use the same rule. The size of the change does not pick the number.

**Minor and major move only when the owner explicitly asks.** Do not choose them because a change feels like a feature or a new draft. When the owner asks for a minor, `0.1.2` becomes `0.2.0`. When the owner asks for a major, it becomes `1.0.0`. Site numbers start at `0.1.0`. The scripture is the third draft; that draft number is not the site version.

The same rules are written for contributors in [CONTRIBUTING.md](./CONTRIBUTING.md), in English and Chinese.

Numbered releases:

| Version | Commit | What it is |
| --- | --- | --- |
| 0.1.0 | `c810973` | Sharing. The commit tree also holds the third draft and pulls #1–#3, which shipped before site versions existed ([#4](https://github.com/cove9988/maieutic/pull/4)) |
| 0.1.1 | `a6d1cb1` | Social icon strip and rotating announcements ([#5](https://github.com/cove9988/maieutic/pull/5)) |
| 0.1.2 | this history | The version page |

### Cut a new version

1. Start from an up-to-date `main`. `git rev-parse HEAD` is the end of the current version.
2. In `versions.json`, set that version's `through` to the full sha.
3. Add one object at the start of `versions`. Its `version` is the next patch. Give it `date`, `name`, `summary`, and `changes`, each with `en` and `zh`. Leave `through` off.
4. Run `node scripts/build-history.mjs`. Then `node scripts/check-version.mjs`.
5. In the pull request, leave `Bump: patch` and paste the same notes. The check [`.github/workflows/version-check.yml`](./.github/workflows/version-check.yml) fails if the patch number did not go up by one, if the English or Chinese notes are missing, or if the generated page is stale.
6. Commit `versions.json`, the generated files, and the edits together.

A minor or major bump needs a line on its own in the pull request body, and only after the owner has asked. [CONTRIBUTING.md](./CONTRIBUTING.md) shows the line. The template does not include it.

On merge, [`.github/workflows/version-history.yml`](./.github/workflows/version-history.yml) tags `vX.Y.Z` and rebuilds the page. The tag for the new version points at the merge commit. Tags for `0.1.0` and `0.1.1` point at the commits in the table. You do not tag by hand. If the action cannot push:

```bash
git tag -a v0.1.0 c810973574ada9c300e7918fd382feb582e6dd0b -m "v0.1.0 Sharing"
git tag -a v0.1.1 a6d1cb19338702b4d769d56cdcabcff91f790040 -m "v0.1.1 Social icon strip"
git push origin v0.1.0 v0.1.1
```

Tag `v0.1.2` on the merge commit of this history.

If the new commit was not yet in the tree, the action commits `Refresh version history [skip ci]` and pushes it. That commit is omitted from the tree the next time, so the action does not keep committing. Pull afterwards. The release tag stays on the merge commit.

The tree links to GitHub because `repositoryPublic` is `true`. If the repository is made private, set that to `false` and run the script again. Commits then render as text, with no links.

## License

The texts in this repository, including the English and Chinese editions, the glossary, and both PDFs, are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (Creative Commons Attribution-ShareAlike 4.0 International). The full legal text is in [LICENSE](./LICENSE).

The HTML also includes page styles, a short glossary filter, and the homepage drawings. That work is covered by the same license. Public-domain portraits on the homepage are listed in [CREDITS.md](./CREDITS.md).
