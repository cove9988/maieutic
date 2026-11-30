# Contributing

Open an issue with a verse anchor and your question, or propose a wording or translation change in a pull request. For technical work, start with the [public ledger proposal](./TODO.md).

Every pull request carries the next semantic version and a changelog entry in both languages. The check fails without them.

## The default is a patch bump

Versions are `MAJOR.MINOR.PATCH`.

**Bump the patch number by one.** If `VERSION` says `3.0.4`, the pull request is `3.0.5`. Do this for scripture corrections and for site work: a typo, a new page, a layout change, a reading fix, a title string. The size of the diff does not choose the number. The patch number does.

**Do not bump minor or major unless the owner explicitly asks you to.** A request in the pull request, or your own judgment that the change “feels like” a feature or a new draft, is not that ask. Wait for the owner to say minor or major.

When the owner does ask:

- **Minor** — they asked for a minor release. The patch goes to 0 and the minor number goes up by one: `3.0.5` becomes `3.1.0`. Use this only for that request. It is the bump for a body of new scripture that keeps every existing verse anchor, or for a site change the owner wants named as its own minor line.
- **Major** — they asked for a new draft, or for a change that breaks existing verse anchors. `3.0.5` becomes `4.0.0`. The third draft is major 3. A fourth draft is `4.0.0`. The major number is the draft. Do not spend it on the site.

This repository starts at `3.0.0` because the text already published here is the third draft. Earlier drafts are not in the repository. The pulls after that draft are patches: `3.0.1` through `3.0.4`, and the version history itself is `3.0.5`. None of those was a minor, because the owner did not ask for one.

### How the check tells a patch from anything else

The version check expects the next patch. A minor or major passes only when the pull request body has one line, on its own, naming the bump the owner asked for:

```
Owner-Bump: minor
```

or:

```
Owner-Bump: major
```

Do not add that line unless the owner asked. The pull request template leaves the bump as `patch` and does not include the line.

## What to edit

1. On an up-to-date `main`, `git rev-parse HEAD` is the end of the version that is current now.
2. In [`versions.json`](./versions.json), set that version’s `through` to the full sha. Add one object at the start of `versions`. It needs `version` (the next patch), `date` (`YYYY-MM-DD`), `name`, `summary`, and `changes`, each with `en` and `zh`. Leave `through` off the new version.
3. Run `node scripts/build-history.mjs`. It rewrites [`history.html`](./history.html), [`CHANGELOG.md`](./CHANGELOG.md), [`assets/history.json`](./assets/history.json), and [`VERSION`](./VERSION), and the version number in the footers. Do not edit those generated files by hand.
4. `node scripts/check-version.mjs` should pass. `node scripts/build-history.mjs --check` is the part that catches a stale page.
5. Fill in the pull request template: the version, `Bump: patch`, and the same English and Chinese notes.
6. Commit `versions.json` together with the generated files and the edits.

On merge, the history action tags `vX.Y.Z` on that commit and rebuilds the public page so the merge commit appears in the tree. You do not tag by hand. If the action cannot push, the tag commands are in the [readme](./readme.md#versions).

A commit whose subject starts with `Refresh version history` is the action’s own follow-up. It is left out of the tree so the action does not commit forever.

## 参与

用经节锚点开一个问题，或用拉取请求提议措辞和翻译。技术上的事，先看 [公账提案](./TODO.md)。

每个拉取请求都要带上下一个语义化版本，以及中英两条变更说明。缺了，检查不会通过。

## 默认只加修订号

版本写成「主版本.次版本.修订号」。

**修订号加一。** `VERSION` 若是 `3.0.4`，这个拉取请求就是 `3.0.5`。经文的改正、网站上的工作，都这样：错字、新的一页、版式、阅读上的修正、书名用字。diff 有多大，不决定编号。决定编号的是修订号。

**主人没有明确要求时，不要动次版本号或主版本号。** 你在请求里觉得这像一项功能、或像新的一稿，都不算主人的要求。等主人说出次版本或主版本。

主人说了的时候：

- **次版本** — 主人要求发一个次版本。修订号归零，次版本号加一：`3.0.5` 成为 `3.1.0`。只在这个要求下使用。它用于增补经文而旧锚点都还指向原来的那一节，或用于主人要点名的一条网站次版本线。
- **主版本** — 主人要求新的一稿，或这次改动会让已有的经节锚点失效。`3.0.5` 成为 `4.0.0`。第三稿的主版本号是 3。第四稿是 `4.0.0`。主版本号是稿次。不要把它花在网站上。

这个仓库从 `3.0.0` 起，因为这里已经发表的是第三稿。更早的稿不在仓库里。这一稿之后的拉取都是修订：`3.0.1` 到 `3.0.4`，版本沿革这一页自己是 `3.0.5`。它们都不是次版本，因为主人没有这样要求。

### 检查怎样分辨修订和其他

版本检查期待下一个修订号。次版本或主版本要能通过，拉取请求的正文里必须单独有一行，写明主人要求的那一种：

```
Owner-Bump: minor
```

或：

```
Owner-Bump: major
```

主人没有要求，就不要加这一行。拉取请求的模板把进位留在 `patch`，模板里也没有这一行。

## 要改哪些文件

1. 在最新的 `main` 上，`git rev-parse HEAD` 是当前这一版的终点。
2. 在 [`versions.json`](./versions.json) 里，给这一版的 `through` 写上完整的 sha。在 `versions` 的开头加一个对象。它要有 `version`（下一个修订号）、`date`（`YYYY-MM-DD`）、`name`、`summary`、`changes`，每项都有 `en` 和 `zh`。新的一版不要写 `through`。
3. 运行 `node scripts/build-history.mjs`。它会重写 [`history.html`](./history.html)、[`CHANGELOG.md`](./CHANGELOG.md)、[`assets/history.json`](./assets/history.json) 和 [`VERSION`](./VERSION)，以及页脚里的版本号。这些生成的文件不要手改。
4. `node scripts/check-version.mjs` 应当通过。`node scripts/build-history.mjs --check` 用来发现页面没有跟上。
5. 填好拉取请求模板：版本号、`Bump: patch`，以及同样的中英说明。
6. 把 `versions.json`、生成的文件和这次的修改一起提交。

合并之后，history 这个动作会在那次提交上打 `vX.Y.Z` 标签，并重建公开的页面，让合并提交出现在树里。不用自己打标签。若动作推不上去，标签命令写在 [readme](./readme.md#versions)。

主题以 `Refresh version history` 开头的提交，是这个动作自己补上的。它不写入树里，动作就不会一直提交下去。
