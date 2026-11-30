/**
 * Homepages and the root language gate.
 * languages.json lists the languages. content/home/<id>.json is the copy.
 * Adding a language is those two, plus nothing else in the layout.
 */

import fs from "node:fs";
import { buildEnglishGlossary } from "./build-glossary.mjs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

export function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function loadLanguages() {
  const file = path.join(root, "languages.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(data.languages) || data.languages.length === 0) {
    throw new Error("languages.json needs a languages array.");
  }
  const ids = new Set();
  data.languages.forEach((lang) => {
    for (const key of ["id", "htmlLang", "hrefLang", "dir", "label", "scripture", "glossary", "pdf", "history", "home", "licensePage", "creditsPage"]) {
      if (!lang[key] || typeof lang[key] !== "string") throw new Error("language " + (lang.id || "?") + " needs " + key);
    }
    if (lang.dir !== "ltr" && lang.dir !== "rtl") throw new Error(lang.id + " dir must be ltr or rtl");
    if (!/^[a-z]{2,3}$/.test(lang.id)) throw new Error(lang.id + " must be a short language id");
    if (ids.has(lang.id)) throw new Error("duplicate language " + lang.id);
    ids.add(lang.id);
    const copyPath = path.join(root, "content/home", lang.id + ".json");
    if (!fs.existsSync(copyPath)) throw new Error("missing content/home/" + lang.id + ".json");
    lang.copy = JSON.parse(fs.readFileSync(copyPath, "utf8"));
    for (const key of ["title", "lede", "skip", "navLabel", "langsLabel", "themeDay", "themeNight", "home", "scripture", "glossary", "pdf", "history", "credits", "license", "share", "copyLink", "copyPrompt", "marksLabel", "drawingsLabel", "marksNote", "drawingsNote", "relatedReading"]) {
      if (typeof lang.copy[key] !== "string" || !lang.copy[key].trim()) throw new Error(lang.id + " copy needs " + key);
    }
    if (!Array.isArray(lang.copy.marks) || lang.copy.marks.length === 0) throw new Error(lang.id + " copy needs marks");
    if (lang.copy.marks.some((mark) => !mark.description)) throw new Error(lang.id + " needs timeline descriptions");
    if (!Array.isArray(lang.copy.drawingCaptions) || lang.copy.drawingCaptions.length !== 3) throw new Error(lang.id + " needs three captions");
    if (!Array.isArray(lang.copy.drawings) || lang.copy.drawings.length !== 3) throw new Error(lang.id + " copy needs three drawing labels");
  });
  if (!data.languages.some((lang) => lang.id === data.fallback)) {
    throw new Error("languages.json fallback must be one of the language ids");
  }
  return data;
}

const ICONS = {
  book: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M4.5 5.2c2-.7 3.8-.3 5.5.7 1.7-1 3.5-1.4 5.5-.7V18c-2-.7-3.8-.3-5.5.7-1.7-1-3.5-1.4-5.5-.7z"/><path fill="none" stroke="currentColor" stroke-width="1.4" d="M10 6.1V18.6"/></svg>',
  list: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" d="M6 8h12M6 12h9M6 16h11"/></svg>',
  page: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M7 4.5h7.2L18 8.2V19.5H7z"/><path fill="none" stroke="currentColor" stroke-width="1.4" d="M14 4.6V8.2H17.8"/></svg>',
  history: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M12 5.5v13"/><circle cx="12" cy="7.2" r="1.35" fill="currentColor"/><circle cx="12" cy="12" r="1.35" fill="currentColor"/><circle cx="12" cy="16.8" r="1.35" fill="currentColor"/></svg>',
  cc: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="9" cy="12" r="3.1" fill="none" stroke="currentColor" stroke-width="1.35"/><circle cx="15.2" cy="12" r="3.1" fill="none" stroke="currentColor" stroke-width="1.35"/></svg>',
  frame: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="6" y="4.8" width="12" height="14.4" fill="none" stroke="currentColor" stroke-width="1.35"/><circle cx="12" cy="10.2" r="1.7" fill="none" stroke="currentColor" stroke-width="1.2"/><path fill="none" stroke="currentColor" stroke-width="1.2" d="M8.2 16.2c.8-1.5 1.8-2.2 3.8-2.2s3 .7 3.8 2.2"/></svg>',
  mark: '<svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2"><path d="M4 22 L12 10 L18 18 L28 6"/><circle cx="12" cy="10" r="1.4" fill="currentColor" stroke="none"/><circle cx="18" cy="18" r="1.4" fill="currentColor" stroke="none"/><circle cx="28" cy="6" r="1.4" fill="currentColor" stroke="none"/></g></svg>',
  share: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="6.5" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="17" cy="6.5" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="17" cy="17.5" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path fill="none" stroke="currentColor" stroke-width="1.4" d="M8.3 11.1 15.2 7.4M8.3 12.9 15.2 16.6"/></svg>',
  link: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" d="M10 13.5 13.5 10M9 8.5 7.8 9.7a3.2 3.2 0 0 0 4.5 4.5L13.5 13M15 15.5l1.2-1.2a3.2 3.2 0 0 0-4.5-4.5L10.5 11"/></svg>',
};

const THEME_BUTTON_FACE = '<svg class="moon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M15 3.2a8.2 8.2 0 1 0 6.4 12.6A6.6 6.6 0 0 1 15 3.2z"/></svg><svg class="sun" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M12 3v2.1M12 18.9V21M3 12h2.1M18.9 12H21M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M18.6 5.4l-1.5 1.5M6.9 17.1 5.4 18.6"/></svg>';

export function themeButton(copy) {
  return '<button type="button" class="theme-toggle" data-theme-toggle aria-label="' + esc(copy.themeNight) + '" data-label-day="' + esc(copy.themeDay) + '" data-label-night="' + esc(copy.themeNight) + '">' + THEME_BUTTON_FACE + "</button>";
}

export function icon(name) {
  return ICONS[name];
}

function iconAnchor(href, label, glyph, current) {
  return '<a href="' + esc(href) + '"' + (current ? ' aria-current="page"' : "") + ' aria-label="' + esc(label) + '" title="' + esc(label) + '">' + glyph + "</a>";
}

export function langSwitcher(languages, currentId, here) {
  const links = languages.map((lang) => {
    const href = here === "home" ? "../" + lang.home : here === "history" ? "../" + lang.id + "/history.html" : lang.home;
    const current = lang.id === currentId;
    return '<a href="' + esc(href) + '" lang="' + esc(lang.htmlLang) + '" hreflang="' + esc(lang.hrefLang) + '"' + (current ? ' aria-current="page"' : "") + ">" + esc(lang.label) + "</a>";
  }).join("");
  const label = languages.find((lang) => lang.id === currentId);
  const aria = label ? label.copy.langsLabel : "Language";
  if (here !== "home") return '<nav class="langs" aria-label="' + esc(aria) + '">' + links + "</nav>";
  return '<details class="language-menu"><summary>' + esc(label ? label.label : aria) + '</summary><nav class="langs" aria-label="' + esc(aria) + '">' + links + "</nav></details>";
}

export function alternateLinks(languages, here) {
  const links = languages.map((lang) => {
    const href = here === "home" ? "../" + lang.home : here === "history" ? "../" + lang.id + "/history.html" : lang.home;
    return '<link rel="alternate" hreflang="' + esc(lang.hrefLang) + '" href="' + esc(href) + '">';
  });
  const xdefault = here === "root" ? "./" : "../";
  links.push('<link rel="alternate" hreflang="x-default" href="' + xdefault + '">');
  return links.join("\n");
}

const VERSE = "/^#(?:front-note|preface(?:-v\\d+)?|outline(?:-\\d+)?|volume-\\d+(?:-chapter-\\d+(?:-v\\d+)?)?|appendix)$/";

function gateScript(languages, fallbackId, mode) {
  const rows = languages.map((lang) => {
    return '{id:"' + lang.id + '",htmlLang:"' + lang.htmlLang + '",home:"' + lang.home + '",scripture:"' + lang.scripture + '",history:"' + lang.history + '"}';
  }).join(",");
  const target = mode === "history" ? "history" : "home";
  return `<script>
(function () {
  var t = "day";
  try {
    var s = localStorage.getItem("maieutic-theme");
    t = (s === "night" || s === "day") ? s : (matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day");
  } catch (e) {}
  document.documentElement.setAttribute("data-theme", t);
  document.documentElement.classList.add("js");
  var langs = [${rows}];
  var fallback = "${fallbackId}";
  var verse = ${VERSE};
  function match(tag) {
    tag = String(tag || "").toLowerCase();
    var i, lang, id, html, primary;
    for (i = 0; i < langs.length; i++) {
      lang = langs[i];
      id = lang.id.toLowerCase();
      html = lang.htmlLang.toLowerCase();
      if (tag === id || tag === html || tag.indexOf(id + "-") === 0 || tag.indexOf(html + "-") === 0) return lang;
    }
    primary = tag.split("-")[0];
    for (i = 0; i < langs.length; i++) if (langs[i].id === primary) return langs[i];
    return null;
  }
  var chosen = null;
  try {
    var list = navigator.languages || [navigator.language || ""];
    for (var n = 0; n < list.length && !chosen; n++) chosen = match(list[n]);
  } catch (e) {}
  var hash = location.hash;
  var isVerse = verse.test(hash);
  if (!chosen && isVerse) {
    for (var f = 0; f < langs.length; f++) if (langs[f].id === fallback) chosen = langs[f];
  }
  if (!chosen) return;
  var dest = isVerse ? chosen.scripture : chosen["${target}"];
  location.replace(dest + location.search + hash);
})();
</script>`;
}

function themeHead(copy, scripture) {
  return `<script>
(function () {
  var t = "day";
  try {
    var s = localStorage.getItem("maieutic-theme");
    t = (s === "night" || s === "day") ? s : (matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day");
  } catch (e) {}
  document.documentElement.setAttribute("data-theme", t);
  document.documentElement.classList.add("js");
  document.addEventListener("DOMContentLoaded", function () {
    var hash = location.hash;
    if (${VERSE}.test(hash) && !document.getElementById(hash.slice(1))) {
      location.replace("${scripture}" + location.search + hash);
    }
  });
})();
</script>`;
}

const STILL = `<svg class="still" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1"><path d="M80 120 L160 180 L120 260 L220 240 L300 140"/><path d="M420 90 L500 160 L470 250 L580 220"/><path d="M640 180 L700 120 L740 200"/><path d="M180 400 L260 360 L340 430 L300 500"/><path d="M520 380 L600 420 L560 500 L680 470"/></g><g fill="currentColor"><circle cx="80" cy="120" r="2.2"/><circle cx="160" cy="180" r="1.6"/><circle cx="120" cy="260" r="1.8"/><circle cx="220" cy="240" r="1.4"/><circle cx="300" cy="140" r="2"/><circle cx="420" cy="90" r="1.7"/><circle cx="500" cy="160" r="2.1"/><circle cx="470" cy="250" r="1.5"/><circle cx="580" cy="220" r="1.8"/><circle cx="640" cy="180" r="1.6"/><circle cx="700" cy="120" r="2"/><circle cx="740" cy="200" r="1.4"/><circle cx="180" cy="400" r="1.8"/><circle cx="260" cy="360" r="1.5"/><circle cx="340" cy="430" r="2"/><circle cx="300" cy="500" r="1.6"/><circle cx="520" cy="380" r="1.7"/><circle cx="600" cy="420" r="2.2"/><circle cx="560" cy="500" r="1.4"/><circle cx="680" cy="470" r="1.8"/></g></svg>`;

// One mapping for both editions. Chapter names come from the destination text.
function scriptureLinks(lang) {
  const mapping = JSON.parse(fs.readFileSync(path.join(root, "content/home/scripture-links.json"), "utf8"));
  const scripture = fs.readFileSync(path.join(root, lang.scripture), "utf8");
  function resolve(id) {
    if (!/^volume-\d+-chapter-\d+$/.test(id)) throw new Error("Invalid scripture chapter: " + id);
    const chapter = scripture.match(new RegExp('<section id="' + id + '"><h3>([^<]+)</h3>'));
    const volumeId = id.split("-chapter-")[0];
    const volume = scripture.match(new RegExp('<section id="' + volumeId + '"><h2>([^<]+)</h2>'));
    if (!chapter || !volume) throw new Error(lang.id + " missing scripture destination " + id);
    // Headings already contain HTML-escaped text from the scripture edition.
    return { href: "../" + lang.scripture + "#" + id, title: volume[1] + " · " + chapter[1] };
  }
  if (mapping.marks.length !== lang.copy.marks.length || mapping.drawings.length !== lang.copy.drawings.length) {
    throw new Error("Every timeline entry and drawing needs a scripture destination");
  }
  return { marks: mapping.marks.map(resolve), drawings: mapping.drawings.map(resolve) };
}

function relatedLink(copy, link) {
  return '<a class="related-reading" href="' + esc(link.href) + '">' + esc(copy.relatedReading) + ': ' + link.title + ' <span aria-hidden="true">→</span></a>';
}

function marksHtml(copy, prefix, links) {
  const items = copy.marks.map((mark, index) => {
    const name = esc(mark.name);
    const when = esc(mark.when);
    const visual = mark.plate
      ? '<img class="plate" src="' + esc(prefix + mark.plate) + '" width="480" height="480" alt="' + name + '">'
      : '<span class="glyph" role="img" aria-label="' + name + '" title="' + name + '"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#g-' + esc(mark.glyph) + '"/></svg></span>';
    return '<li><div class="when">' + when + '</div><a class="timeline-image-link" href="' + esc(links[index].href) + '">' + visual + "</a><div><h3>" + name + "</h3><p>" + esc(mark.description) + "</p>" + relatedLink(copy, links[index]) + "</div></li>";
  }).join("\n");
  return '<section class="marks" aria-labelledby="marks-title"><h2 id="marks-title">' + esc(copy.marksLabel) + '</h2><p class="note">' + esc(copy.marksNote) + '</p><ol class="timeline">' + items + "</ol></section>";
}

function drawingsHtml(copy, links) {
  const raw = fs.readFileSync(path.join(root, "templates/gallery.html"), "utf8");
  const figures = raw.split("<figure>").slice(1);
  const body = figures.map((figure, index) => {
    const svg = figure.slice(0, figure.indexOf("</svg>") + 6).replace('aria-hidden="true"', 'role="img" aria-label="' + esc(copy.drawings[index]) + '"');
    return '<figure><a class="drawing-image-link" href="' + esc(links[index].href) + '">' + svg + '</a><figcaption><strong>' + esc(copy.drawings[index]) + "</strong>" + esc(copy.drawingCaptions[index]) + relatedLink(copy, links[index]) + "</figcaption></figure>";
  }).join("\n");
  return '<section class="drawings" aria-labelledby="drawings-title"><h2 id="drawings-title">' + esc(copy.drawingsLabel) + '</h2><p class="note">' + esc(copy.drawingsNote) + '</p><div class="gallery">' + body + "</div></section>";
}

function socialStrip() {
  const pending = [
    ["whatsapp", "WhatsApp"],
    ["x", "X"],
    ["instagram", "Instagram"],
    ["youtube", "YouTube"],
    ["discord", "Discord"],
    ["facebook", "Facebook"],
    ["tiktok", "TikTok"],
    ["xiaohongshu", "Xiaohongshu"],
    ["wechat", "WeChat"],
    ["reddit", "Reddit"],
  ];
  const icons = pending.map(([id, name]) => {
    return '<span class="social-link social-link--' + id + '" role="img" aria-disabled="true" aria-label="' + name + ' — coming soon" title="' + name + ' — coming soon"><span class="social-icon" aria-hidden="true"></span></span>';
  }).join("");
  return '<div class="social-links" role="group" aria-label="Maieutic communication channels"><a class="social-link social-link--github" href="https://github.com/cove9988/maieutic" target="_blank" rel="noopener noreferrer" aria-label="Maieutic on GitHub — star the project" title="GitHub — star the project"><span class="social-icon" aria-hidden="true"></span></a>' + icons + "</div>";
}

function shareControls(copy) {
  return '<button type="button" class="icon-button" data-share hidden aria-label="' + esc(copy.share) + '">' + ICONS.share + '</button>'
    + '<button type="button" class="icon-button" data-copy hidden aria-label="' + esc(copy.copyLink) + '">' + ICONS.link + '</button>'
    + '<p class="share-status" role="status" aria-live="polite"></p>'
    + '<div class="share-fallback" hidden><label for="share-url">' + esc(copy.copyPrompt) + '</label> <input id="share-url" type="url" readonly value="https://8bv.world/"></div>';
}

function homeSocial(lang) {
  const data = JSON.parse(fs.readFileSync(path.join(root, "content/social.json"), "utf8"));
  if (!Array.isArray(data.channels) || data.channels.length === 0) {
    throw new Error("content/social.json needs a channels array");
  }
  const labels = data.groupLabel || {};
  const group = labels[lang.id] || labels.en;
  if (!group) throw new Error("content/social.json needs groupLabel.en");
  const seen = new Set();
  const links = data.channels.map((channel) => {
    if (!channel || !/^[a-z0-9]+$/.test(channel.id || "")) throw new Error("Each social channel needs a short id");
    if (seen.has(channel.id)) throw new Error("Duplicate social channel " + channel.id);
    seen.add(channel.id);
    if (typeof channel.name !== "string" || !channel.name.trim()) throw new Error(channel.id + " needs a name");
    let href;
    try {
      href = new URL(channel.href);
    } catch (error) {
      throw new Error(channel.id + " needs an https URL");
    }
    if (href.protocol !== "https:") throw new Error(channel.id + " must use https");
    if (typeof channel.path !== "string" || !channel.path.trim() || /[<>"']/.test(channel.path)) {
      throw new Error(channel.id + " needs one SVG path");
    }
    const name = esc(channel.name.trim());
    return '<a href="' + esc(href.href) + '" target="_blank" rel="noopener me" aria-label="' + name + '" title="' + name + '"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + esc(channel.path) + '"/></svg></a>';
  }).join("");
  return '<nav class="home-social" aria-label="' + esc(group) + '">' + links + "</nav>";
}

function homePage(lang, languages, version) {
  const copy = lang.copy;
  const prefix = "../";
  const reading = scriptureLinks(lang);
  const sprites = fs.readFileSync(path.join(root, "templates/sprites.svg"), "utf8");
  const icons = '<nav class="reading-links" aria-label="' + esc(copy.navLabel) + '">'
    + [[prefix + lang.scripture, copy.scripture, ICONS.book], [prefix + lang.glossary, copy.glossary, ICONS.list], [prefix + lang.pdf, copy.pdf, ICONS.page], ["history.html", copy.history, ICONS.history]]
      .map(([href, label, glyph]) => '<a href="' + esc(href) + '">' + glyph + '<span>' + esc(label) + '</span></a>').join("") + '</nav>';
  return `<!-- Generated from languages.json and content/home/${lang.id}.json. Do not edit by hand. -->
<!doctype html>
<html lang="${esc(lang.htmlLang)}" dir="${esc(lang.dir)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(copy.title)}</title>
<meta name="application-version" content="${esc(version)}">
${alternateLinks(languages, "home")}
${themeHead(copy, prefix + lang.scripture)}
<link rel="stylesheet" href="${prefix}assets/home.css?v=${esc(version)}">
<link rel="stylesheet" href="${prefix}assets/banner.css?v=${esc(version)}">
<script defer src="${prefix}assets/banner.js?v=${esc(version)}-rotation"></script>
</head>
<body>
<a class="skip" href="#read">${esc(copy.skip)}</a>
<div class="site-top">
<div class="announcement-slot" data-announcement-slot></div>
<header class="bar">
${langSwitcher(languages, lang.id, "home")}
${themeButton(copy)}
</header>
</div>
<div class="sky">
${STILL}
<canvas id="field" aria-hidden="true"></canvas>
<div class="hero" id="read">
<h1><a class="title-link" href="${esc(prefix + lang.scripture)}">${esc(copy.title)}</a></h1>
${homeSocial(lang)}
<p class="lede">${esc(copy.lede).replace(/\n/g, "<br>")}</p>
<div class="reading-toolbar">
${icons}
<div class="spread-actions">${shareControls(copy)}</div>
</div>
</div>
</div>
${sprites}
<main>
${marksHtml(copy, prefix, reading.marks)}
${drawingsHtml(copy, reading.drawings)}
</main>
<footer class="foot">
${socialStrip()}
<nav class="icons" aria-label="${esc(copy.navLabel)}">
${iconAnchor(prefix + lang.licensePage, copy.license, ICONS.cc)}
${iconAnchor(prefix + lang.creditsPage, copy.credits, ICONS.frame)}
</nav>
<a class="site-version" href="history.html">v${esc(version)}</a>
</footer>
<script src="${prefix}assets/field.js"></script>
<script src="${prefix}assets/share.js"></script>
<script src="${prefix}assets/chrome.js"></script>
</body>
</html>
`;
}

function gatePage(languages, fallback, mode, version) {
  const fallbackLang = languages.find((lang) => lang.id === fallback) || languages[0];
  const copy = fallbackLang.copy;
  const title = mode === "history" ? copy.history : "Maieutic";
  const links = languages.map((lang) => {
    const href = mode === "history" ? lang.id + "/history.html" : lang.home;
    return '<a href="' + esc(href) + '" lang="' + esc(lang.htmlLang) + '" hreflang="' + esc(lang.hrefLang) + '">' + esc(lang.label) + "</a>";
  }).join("");
  const alternates = languages.map((lang) => {
    const href = mode === "history" ? lang.id + "/history.html" : lang.home;
    return '<link rel="alternate" hreflang="' + esc(lang.hrefLang) + '" href="' + esc(href) + '">';
  }).join("\n");
  return `<!-- Generated from languages.json. Do not edit by hand. -->
<!doctype html>
<html lang="${esc(fallbackLang.htmlLang)}" dir="${esc(fallbackLang.dir)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${alternates}
<link rel="alternate" hreflang="x-default" href="./">
${gateScript(languages, fallback, mode)}
<link rel="stylesheet" href="assets/home.css">
</head>
<body>
<a class="skip" href="#choose">${esc(copy.langsLabel)}</a>
<div class="sky choose-sky">
${STILL}
<canvas id="field" aria-hidden="true"></canvas>
<main class="choose" id="choose">
<p class="mark-only">${ICONS.mark}</p>
<nav class="langs langs-choose" aria-label="${esc(copy.langsLabel)}">
${links}
</nav>
<a class="site-version" href="${mode === "history" ? fallbackLang.history : fallbackLang.id + "/history.html"}">v${esc(version)}</a>
</main>
</div>
<script src="assets/field.js"></script>
<script src="assets/chrome.js"></script>
</body>
</html>
`;
}

export function historyChrome(lang, languages, version) {
  const copy = lang.copy;
  const prefix = "../";
  const icons = '<nav class="icons" aria-label="' + esc(copy.navLabel) + '">'
    + iconAnchor(prefix + lang.home, copy.home, ICONS.mark)
    + iconAnchor(prefix + lang.scripture, copy.scripture, ICONS.book)
    + iconAnchor(prefix + lang.glossary, copy.glossary, ICONS.list)
    + iconAnchor(prefix + lang.pdf, copy.pdf, ICONS.page)
    + iconAnchor("history.html", copy.history, ICONS.history, true)
    + "</nav>";
  return { icons, switcher: langSwitcher(languages, lang.id, "history"), theme: themeButton(copy), alternates: alternateLinks(languages, "history"), prefix };
}

export function buildHomes(version) {
  const data = loadLanguages();
  const files = { "en/glossary.html": buildEnglishGlossary(version) };
  data.languages.forEach((lang) => {
    files[lang.id + "/index.html"] = homePage(lang, data.languages, version);
  });
  files["index.html"] = gatePage(data.languages, data.fallback, "home", version);
  files["history.html"] = gatePage(data.languages, data.fallback, "history", version);
  return files;
}

export function languageById(id) {
  return loadLanguages().languages.find((lang) => lang.id === id);
}

export function allLanguages() {
  return loadLanguages();
}
