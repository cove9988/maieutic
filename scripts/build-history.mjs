#!/usr/bin/env node
/**
 * Rebuild the version history from versions.json and git.
 *
 * versions.json is the source of the bilingual notes. This script reads the
 * commits on main for each version and writes:
 *   history.html          the public page
 *   CHANGELOG.md          the same notes, for the repository
 *   assets/history.json   the notes plus the resolved commits
 *   VERSION               the current x.y.z, one line
 * and sets every <a class="site-version"> to the current version.
 *
 * A commit whose subject starts with "Refresh version history" is left out
 * of the tree, so the GitHub Action that runs this script does not list its
 * own commit, and running the script twice changes nothing.
 *
 * Usage: node scripts/build-history.mjs [--check]
 * --check exits 1 when a generated file would change, and writes nothing.
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { allLanguages, buildHomes, historyChrome } from "./build-pages.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const REFRESH = "Refresh version history";
const STAMP_FILES = [
  "maieutic.html",
  "maieutic_zh.html",
  "glossary.html",
  "credits.html",
  "zh/credits.html",
  "zh/license.html",
];

const check = process.argv.includes("--check");

function git(args) {
  const out = execFileSync("git", args, { encoding: "utf8" });
  return out.endsWith("\n") ? out.slice(0, -1) : out;
}

function isAncestor(older, newer) {
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", older, newer], { encoding: "utf8" });
    return true;
  } catch (error) {
    if (error.status === 1) return false;
    throw error;
  }
}

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fail(message) {
  console.error("build-history: " + message);
  process.exit(1);
}

function readCatalog() {
  let catalog;
  try {
    catalog = JSON.parse(fs.readFileSync("versions.json", "utf8"));
  } catch (error) {
    fail("versions.json: " + error.message);
  }
  if (!catalog || !Array.isArray(catalog.versions) || catalog.versions.length === 0) {
    fail("versions.json needs a non-empty versions array.");
  }
  if (typeof catalog.repository !== "string" || !catalog.repository.startsWith("https://")) {
    fail("versions.json repository must be an https URL.");
  }
  if (typeof catalog.repositoryPublic !== "boolean") {
    fail("versions.json repositoryPublic must be true or false.");
  }
  for (const lang of ["en", "zh"]) {
    const paras = catalog.intro && catalog.intro[lang];
    if (!Array.isArray(paras) || paras.length === 0 || paras.some((p) => typeof p !== "string" || !p.trim())) {
      fail("versions.json intro." + lang + " must be a list of paragraphs.");
    }
  }
  catalog.versions.forEach((version, index) => {
    if (!/^\d+\.\d+\.\d+$/.test(version.version || "")) {
      fail("version at index " + index + " must look like 3.0.5.");
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(version.date || "")) {
      fail(version.version + " needs a YYYY-MM-DD date.");
    }
    for (const key of ["name", "summary"]) {
      for (const lang of ["en", "zh"]) {
        if (!version[key] || typeof version[key][lang] !== "string" || !version[key][lang].trim()) {
          fail(version.version + " needs " + key + "." + lang + ".");
        }
      }
    }
    if (!Array.isArray(version.changes) || version.changes.length === 0) {
      fail(version.version + " needs at least one change.");
    }
    version.changes.forEach((change, changeIndex) => {
      for (const lang of ["en", "zh"]) {
        if (!change || typeof change[lang] !== "string" || !change[lang].trim()) {
          fail(version.version + " change " + (changeIndex + 1) + " needs " + lang + ".");
        }
      }
    });
    if (version.through !== undefined && !/^[0-9a-f]{40}$/.test(version.through)) {
      fail(version.version + " through must be a full commit sha, or omitted for the current version.");
    }
    if (version.pr !== undefined && !Number.isInteger(version.pr)) {
      fail(version.version + " pr must be an integer.");
    }
    (version.prCommits || []).forEach((commit) => {
      if (!commit || !/^[0-9a-f]{40}$/.test(commit.sha || "")) fail(version.version + " has a prCommit without a full sha.");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(commit.date || "")) fail(version.version + " prCommit " + commit.sha + " needs a date.");
      if (typeof commit.subject !== "string" || !commit.subject.trim()) fail(version.version + " prCommit " + commit.sha + " needs a subject.");
    });
  });
  for (let i = 0; i < catalog.versions.length - 1; i += 1) {
    if (compareVersions(catalog.versions[i].version, catalog.versions[i + 1].version) <= 0) {
      fail("list versions newest first. " + catalog.versions[i].version + " is not newer than the next entry.");
    }
  }
  const headless = catalog.versions.filter((version) => !version.through);
  if (headless.length !== 1 || headless[0] !== catalog.versions[0]) {
    fail("omit through on the current version only, and keep that version first.");
  }
  return catalog;
}

function compareVersions(a, b) {
  const left = a.split(".").map(Number);
  const right = b.split(".").map(Number);
  for (let i = 0; i < 3; i += 1) {
    if (left[i] !== right[i]) return left[i] - right[i];
  }
  return 0;
}

function commitExists(sha) {
  try {
    git(["cat-file", "-e", sha + "^{commit}"]);
    return true;
  } catch (error) {
    return false;
  }
}

function logRange(fromExclusive, toInclusive) {
  const format = "%H%x1f%ad%x1f%s";
  const args = ["log", "--first-parent", "--date=short", "--format=" + format];
  args.push(fromExclusive ? fromExclusive + ".." + toInclusive : toInclusive);
  const out = git(args);
  if (!out) return [];
  return out.split("\n").filter(Boolean).map((line) => {
    const parts = line.split("\u001f");
    if (parts.length !== 3) fail("could not read a git log line: " + line);
    return { sha: parts[0], short: parts[0].slice(0, 7), date: parts[1], subject: parts[2] };
  }).filter((commit) => !commit.subject.startsWith(REFRESH));
}

function resolve(catalog) {
  const oldestFirst = catalog.versions.slice().reverse();
  let previous = null;
  const resolved = [];
  for (const version of oldestFirst) {
    const through = version.through || git(["rev-parse", "HEAD"]);
    if (!commitExists(through)) fail(version.version + " through " + through + " is not a commit in this clone.");
    if (previous && !isAncestor(previous, through)) {
      fail(version.version + " does not descend from the previous version.");
    }
    const commits = logRange(previous, through);
    // Record the last real commit, not HEAD. A later "Refresh version history"
    // commit is omitted from the tree, and pinning it here would change the
    // generated file on every refresh.
    const recorded = version.through || (commits[0] ? commits[0].sha : previous) || through;
    resolved.push({ ...version, resolvedThrough: recorded, commits });
    previous = through;
  }
  resolved.reverse();
  return resolved;
}

function paragraphs(list) {
  return list.map((text) => "    <p>" + esc(text) + "</p>").join("\n");
}

function changeList(changes, lang) {
  return "      <ul>\n" + changes.map((change) => "        <li>" + esc(change[lang]) + "</li>").join("\n") + "\n      </ul>";
}

function commitItem(commit, catalog) {
  const short = commit.sha.slice(0, 7);
  const subject = esc(commit.subject);
  const when = esc(commit.date);
  const body = catalog.repositoryPublic
    ? "<a href=\"" + esc(catalog.repository + "/commit/" + commit.sha) + "\">" + esc(short) + " <span class=\"subject\">" + subject + "</span></a>"
    : "<span class=\"sha\">" + esc(short) + "</span> <span class=\"subject\">" + subject + "</span>";
  return "        <li><time datetime=\"" + when + "\">" + when + "</time> " + body + "</li>";
}

function commitGroup(label, commits, catalog) {
  if (!commits.length) return "";
  return [
    "    <p class=\"tree-label\">" + label + "</p>",
    "    <ul class=\"tree\">",
    commits.map((commit) => commitItem(commit, catalog)).join("\n"),
    "    </ul>",
  ].join("\n");
}

function say(lang, en, zh) {
  return lang === "zh" ? zh : en;
}

function versionArticle(version, catalog, isCurrent, lang) {
  const slug = "v" + version.version.replace(/\./g, "-");
  const mainlineShas = new Set(version.commits.map((commit) => commit.sha));
  const prOnly = (version.prCommits || []).filter((commit) => !mainlineShas.has(commit.sha));
  const prWord = say(lang, "Pull request #", "拉取请求 #");
  const prLink = version.pr
    ? " · " + (catalog.repositoryPublic
      ? "<a href=\"" + esc(catalog.repository + "/pull/" + version.pr) + "\">" + prWord + version.pr + "</a>"
      : prWord + version.pr)
    : "";
  const tree = version.commits.length
    ? commitGroup(say(lang, "On main", "在 main 上"), version.commits, catalog)
    : "    <p class=\"empty\">" + esc(say(lang, "No commit on main is newer than the previous version yet.", "main 上还没有比上一版更新的提交。")) + "</p>";
  const prLabel = version.pr
    ? say(lang, "On pull request #" + version.pr + ", before the squash", "拉取请求 #" + version.pr + " 里，压缩合并之前")
    : say(lang, "On the pull request, before the squash", "拉取请求里，压缩合并之前");
  const prTree = prOnly.length ? "\n" + commitGroup(prLabel, prOnly, catalog) : "";
  const htmlLang = lang === "zh" ? "zh-Hans" : "en";
  return [
    "  <section class=\"version" + (isCurrent ? " is-current" : "") + "\" id=\"" + slug + "\">",
    isCurrent ? "    <p class=\"current-mark\">" + esc(say(lang, "Current", "当前")) + "</p>" : "",
    "    <h2>v" + esc(version.version) + "</h2>",
    "    <p class=\"ver-meta\"><time datetime=\"" + esc(version.date) + "\">" + esc(version.date) + "</time> · " + esc(version.name[lang] || version.name.en) + prLink + "</p>",
    "    <div lang=\"" + htmlLang + "\">",
    "      <p>" + esc(version.summary[lang] || version.summary.en) + "</p>",
    changeList(version.changes, lang),
    "    </div>",
    tree,
    prTree,
    "  </section>",
  ].filter((line) => line !== "").join("\n");
}

const themeHead = `<script>
(function () {
  var t = "day";
  try {
    var s = localStorage.getItem("maieutic-theme");
    t = (s === "night" || s === "day") ? s : (matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day");
  } catch (e) {}
  document.documentElement.setAttribute("data-theme", t);
})();
</script>`;

const themeButton = `<button type="button" class="theme-toggle" data-theme-toggle aria-label="Switch theme"><svg class="moon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M15 3.2a8.2 8.2 0 1 0 6.4 12.6A6.6 6.6 0 0 1 15 3.2z"/></svg><svg class="sun" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M12 3v2.1M12 18.9V21M3 12h2.1M18.9 12H21M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M18.6 5.4l-1.5 1.5M6.9 17.1 5.4 18.6"/></svg></button>`;

function page(catalog, versions, lang) {
  const current = versions[0];
  const copy = lang.copy;
  const chrome = historyChrome(lang, allLanguages().languages, current.version);
  const linkNote = catalog.repositoryPublic
    ? say(lang.id, "The repository is public, so each commit links to its page on GitHub.", "仓库是公开的，所以每条提交都链到 GitHub 上的那一页。")
    : say(lang.id, "The repository is private, so commits are named here as text, without links.", "仓库是私有的，所以这里的提交只写文字，不加链接。");
  const articles = versions.map((version, index) => versionArticle(version, catalog, index === 0, lang.id)).join("\n\n");
  const intro = (catalog.intro[lang.id] || catalog.intro.en).map((text) => "    <p>" + esc(text) + "</p>").join("\n");
  const closing = lang.id === "zh"
    ? "每个拉取请求都把 <a href=\"../versions.json\">versions.json</a> 和 <a href=\"../VERSION\">VERSION</a> 里的修订号加一，并写上中英说明，然后运行 <code>node scripts/build-history.mjs</code>。次版本号和主版本号只有主人明确要求时才动。规则写在 <a href=\"../CONTRIBUTING.md\">CONTRIBUTING</a>。"
    : "Every pull request raises the patch number by one in <a href=\"../versions.json\">versions.json</a> and <a href=\"../VERSION\">VERSION</a>, with notes in both languages, then runs <code>node scripts/build-history.mjs</code>. Minor and major move only when the owner asks. The rules are in <a href=\"../CONTRIBUTING.md\">CONTRIBUTING</a>.";
  const h1 = lang.id === "zh" ? "版本沿革" : "Version history";
  return `<!-- Generated by scripts/build-history.mjs from versions.json. Do not edit by hand. -->
<!doctype html>
<html lang="${esc(lang.htmlLang)}" dir="${esc(lang.dir)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>v${esc(current.version)} · ${esc(h1)}</title>
${chrome.alternates}
${themeHead}
<link rel="stylesheet" href="../assets/read.css">
</head>
<body class="scripture history">
<a class="skip" href="#history">${esc(copy.skip)}</a>
<div class="mast">
${chrome.switcher}
<div class="mast-end">
${chrome.icons}
<a class="site-version" href="#v${esc(current.version.replace(/\./g, "-"))}">v${esc(current.version)}</a>
${chrome.theme}
</div>
</div>
<nav class="sidetoc" aria-label="${esc(h1)}" data-label="${esc(h1)}"></nav>
<main id="history">
<header>
<h1>${esc(h1)}</h1>
</header>
<div lang="${esc(lang.htmlLang)}">
${intro}
    <p>${esc(linkNote)}</p>
</div>

${articles}

<section class="closing" id="cutting-a-version">
  <h2>${esc(say(lang.id, "Cutting a version", "发布一版"))}</h2>
  <p>${closing}</p>
</section>
</main>
<footer class="colophon foot-icons">${chrome.icons}<a class="site-version" href="#v${esc(current.version.replace(/\./g, "-"))}">v${esc(current.version)}</a></footer>
<script src="../assets/chrome.js"></script>
</body>
</html>
`;
}

function changelog(catalog, versions) {
  const blocks = versions.map((version) => {
    const pr = !version.pr
      ? ""
      : catalog.repositoryPublic
        ? ` ([#${version.pr}](${catalog.repository}/pull/${version.pr}))`
        : ` (#${version.pr})`;
    const lines = [
      `## [${version.version}] — ${version.date} — ${version.name.en} / ${version.name.zh}${pr}`,
      "",
      version.summary.en,
      "",
      version.summary.zh,
      "",
      ...version.changes.flatMap((change) => [`- ${change.en}`, `  ${change.zh}`, ""]),
      "### On main",
      "",
    ];
    if (version.commits.length === 0) {
      lines.push("_No commit on main is newer than the previous version yet._", "");
    } else {
      version.commits.forEach((commit) => {
        const short = commit.sha.slice(0, 7);
        const ref = catalog.repositoryPublic ? `[\`${short}\`](${catalog.repository}/commit/${commit.sha})` : `\`${short}\``;
        lines.push(`- ${commit.date} ${ref} ${commit.subject}`);
      });
      lines.push("");
    }
    const mainline = new Set(version.commits.map((commit) => commit.sha));
    const prOnly = (version.prCommits || []).filter((commit) => !mainline.has(commit.sha));
    if (prOnly.length) {
      lines.push("### On the pull request, before the squash", "");
      prOnly.forEach((commit) => {
        const short = commit.sha.slice(0, 7);
        const ref = catalog.repositoryPublic ? `[\`${short}\`](${catalog.repository}/commit/${commit.sha})` : `\`${short}\``;
        lines.push(`- ${commit.date} ${ref} ${commit.subject}`);
      });
      lines.push("");
    }
    return lines.join("\n");
  });
  return [
    "# Changelog",
    "",
    "Generated from [`versions.json`](./versions.json) by `node scripts/build-history.mjs`. Edit `versions.json`, then run the script. Do not edit this file by hand.",
    "",
    "The major number is the manuscript draft. This repository begins with the third draft, so the numbers start at 3. Earlier drafts are not in this repository.",
    "",
    ...blocks,
  ].join("\n").replace(/\n{3,}/g, "\n\n").replace(/\n*$/, "\n");
}

function historyJson(catalog, versions) {
  const data = {
    repository: catalog.repository,
    repositoryPublic: catalog.repositoryPublic,
    current: versions[0].version,
    versions: versions.map((version) => ({
      version: version.version,
      date: version.date,
      name: version.name,
      summary: version.summary,
      changes: version.changes,
      through: version.resolvedThrough,
      pr: version.pr || null,
      commits: version.commits.map((commit) => ({
        sha: commit.sha,
        short: commit.short || commit.sha.slice(0, 7),
        date: commit.date,
        subject: commit.subject,
      })),
      prCommits: (version.prCommits || []).map((commit) => ({
        sha: commit.sha,
        short: commit.sha.slice(0, 7),
        date: commit.date,
        subject: commit.subject,
      })),
    })),
  };
  return JSON.stringify(data, null, 2) + "\n";
}

function stamp(file, version) {
  const current = fs.readFileSync(file, "utf8");
  let hits = 0;
  let next = current.replace(/class="site-version"([^>]*)>(Maieutic )?v\d+\.\d+\.\d+/g, (full, attrs, prefix) => {
    hits += 1;
    return 'class="site-version"' + attrs + ">" + (prefix || "") + "v" + version;
  });
  next = next.replace(/(name="application-version" content=")\d+\.\d+\.\d+"/g, (full, prefix) => {
    hits += 1;
    return prefix + version + '"';
  });
  next = next.replace(/(\?v=)\d+\.\d+\.\d+/g, (full, prefix) => {
    hits += 1;
    return prefix + version;
  });
  if (!/class="site-version"/.test(current)) {
    fail(file + " has no site-version marker. Add <a class=\"site-version\" href=\"history.html\">v0.0.0</a>.");
  }
  return next.endsWith("\n") ? next : next + "\n";
}

function writeOrCheck(file, content) {
  const previous = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  if (previous === content) return false;
  if (check) {
    console.error("out of date: " + file);
    return true;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  console.log("wrote " + file);
  return true;
}

const catalog = readCatalog();
const versions = resolve(catalog);
const current = versions[0].version;
let drifted = false;
const site = allLanguages();
for (const lang of site.languages) {
  drifted = writeOrCheck(lang.id + "/history.html", page(catalog, versions, lang)) || drifted;
}
const homes = buildHomes(current);
for (const file of Object.keys(homes)) {
  drifted = writeOrCheck(file, homes[file]) || drifted;
}
drifted = writeOrCheck("CHANGELOG.md", changelog(catalog, versions)) || drifted;
drifted = writeOrCheck("assets/history.json", historyJson(catalog, versions)) || drifted;
drifted = writeOrCheck("VERSION", current + "\n") || drifted;
for (const file of STAMP_FILES) drifted = writeOrCheck(file, stamp(file, current)) || drifted;

if (check && drifted) process.exit(1);
if (!drifted) console.log("version history is current (v" + current + ").");
