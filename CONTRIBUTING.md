# Contributing

Open an issue with a verse anchor and your question, or propose a wording or translation change in a pull request. For technical work, start with the [public ledger proposal](./TODO.md).

Every pull request carries the next semantic version and a changelog entry in both languages. The check fails without them.

## The default is a patch bump

Versions are `MAJOR.MINOR.PATCH`.

**Bump the patch number by one.** If `VERSION` says `0.1.1`, the pull request is `0.1.2`. Do this for scripture corrections and for site work: a typo, a new page, a layout change, a reading fix, a title string. The size of the diff does not choose the number. The patch number does.

**Do not bump minor or major unless the owner explicitly asks you to.** A request in the pull request, or your own judgment that the change “feels like” a feature or a new draft, is not that ask. Wait for the owner to say minor or major.

When the owner does ask:

- **Minor** — they asked for a minor release. The patch goes to 0 and the minor number goes up by one: `0.1.2` becomes `0.2.0`. Use this only for that request.
- **Major** — they asked for a major release. `0.1.2` becomes `1.0.0`.

Site numbers start at `0.1.0`. The scripture is the third draft; that is not the site version. `0.1.0` and `0.1.1` are already on main. This history is `0.1.2`.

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

## Add a language

The homepages share one layout. A new language does not need a redesign.

1. Copy `content/home/en.json` to `content/home/<id>.json` and translate the short strings. Leave the pictures. The names are for screen readers; the dates stay visible and short.
2. Add one object to `languages` in `languages.json`.
   - `id`: a short code, `ja`, `ko`, `fr`, `de`, `ru`, `ar`.
   - `label`: what the switcher shows. Latin-script languages use a lowercase code (`en`, `fr`, `de`). Any other script uses a short name in that script (`中文`, `日本語`, `한국어`, `العربية`, `Русский`). Russian is Cyrillic, so the label is `Русский`, not `ru`.
   - `dir`: `ltr`, or `rtl` for Arabic and other right-to-left languages. The homepage and the history chrome already use logical CSS properties.
   - `htmlLang`, `hrefLang`, and the paths `scripture`, `glossary`, `pdf`, `history`, `home`.
3. Run `node scripts/build-history.mjs`. It writes `<id>/index.html`, `<id>/history.html`, and rebuilds the root chooser. The switcher lists the new label on its own.
4. The scripture itself is separate. Until that file exists, its icon points nowhere useful.

The font stack already names faces for Latin, Cyrillic, Chinese, and Arabic. Nothing is downloaded; `lang` lets the browser choose a face it has.

## 参与

用经节锚点开一个问题，或用拉取请求提议措辞和翻译。技术上的事，先看 [公账提案](./TODO.md)。

每个拉取请求都要带上下一个语义化版本，以及中英两条变更说明。缺了，检查不会通过。

## 默认只加修订号

版本写成「主版本.次版本.修订号」。

**修订号加一。** `VERSION` 若是 `0.1.1`，这个拉取请求就是 `0.1.2`。经文的改正、网站上的工作，都这样：错字、新的一页、版式、阅读上的修正、书名用字。diff 有多大，不决定编号。决定编号的是修订号。

**主人没有明确要求时，不要动次版本号或主版本号。** 你在请求里觉得这像一项功能、或像新的一稿，都不算主人的要求。等主人说出次版本或主版本。

主人说了的时候：

- **次版本** — 主人要求发一个次版本。修订号归零，次版本号加一：`0.1.2` 成为 `0.2.0`。只在这个要求下使用。
- **主版本** — 主人要求一个主版本。`0.1.2` 成为 `1.0.0`。

网站编号从 `0.1.0` 起。经文是第三稿，那不是网站版本号。`0.1.0` 和 `0.1.1` 已经在 main 上。这一页是 `0.1.2`。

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

## 加一种语言

首页共用一套版面。新的语言不必重做设计。

1. 把 `content/home/en.json` 复制为 `content/home/<id>.json`，译那些短句。图画不动。名字给读屏用；日期仍显示，并且很短。
2. 在 `languages.json` 的 `languages` 里加一个对象。
   - `id`：短代码，如 `ja`、`ko`、`fr`、`de`、`ru`、`ar`。
   - `label`：切换器上的字。拉丁字母的语言用小写代码（`en`、`fr`、`de`）。别的文字用自己的短名字（`中文`、`日本語`、`한국어`、`العربية`、`Русский`）。俄文是西里尔字母，所以写 `Русский`，不写 `ru`。
   - `dir`：`ltr`；阿拉伯文等从右向左的语言写 `rtl`。首页和版本沿革的栏已经用了逻辑方向的 CSS。
   - `htmlLang`、`hrefLang`，以及 `scripture`、`glossary`、`pdf`、`history`、`home` 的路径。
3. 运行 `node scripts/build-history.mjs`。它写出 `<id>/index.html`、`<id>/history.html`，并重建根目录的选择页。切换器自己带上新标签。
4. 经文本身是另一件事。在那份文件还没有的时候，图标会指向一个还不存在的页面。

字体栈里已经写了拉丁、西里尔、中文和阿拉伯文的字体名。不下载字体；`lang` 让浏览器选用它已有的字形。
