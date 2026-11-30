import fs from 'node:fs';

const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const plain = value => value.replace(/<[^>]*>/g, '').trim();
const attr = value => value.replace(/"/g, '&quot;');

// The bilingual glossary remains the single source for definitions and relationships.
export function buildEnglishGlossary(version) {
  const source = read('glossary.html');
  const scripture = read('maieutic.html');
  const names = new Map([...source.matchAll(/<article id="([^"]+)"[^>]*>\s*<h3>[\s\S]*?<span class="en-name" lang="en">([\s\S]*?)<\/span>/g)].map(m => [m[1], m[2]]));
  const categories = [...source.matchAll(/<section id="(cat-[^"]+)" class="cat"><h2>[\s\S]*?<small>(.*?)<\/small><\/h2>([\s\S]*?)<\/section>/g)];
  if (names.size !== 78 || categories.length !== 9) throw new Error('Unexpected glossary structure');
  function citation(id) {
    if (!id) return {label: 'The Scripture of Many Voices', preview: 'Read the English scripture'};
    const element = scripture.match(new RegExp('<([a-z0-9]+)[^>]*\\bid="' + id + '"[^>]*>([\\s\\S]*?)</\\1>'));
    if (!element) throw new Error('Missing English scripture target: ' + id);
    const chapter = id.match(/^(volume-\d+-chapter-\d+)(?:-v(\d+))?$/);
    let label;
    if (chapter) {
      const heading = scripture.match(new RegExp('id="' + chapter[1] + '"[^>]*>\\s*<h3[^>]*>(.*?)</h3>'));
      if (!heading) throw new Error('Missing chapter heading: ' + chapter[1]);
      label = 'Volume ' + id.match(/^volume-(\d+)/)[1] + ' · ' + plain(heading[1]) + (chapter[2] ? ' · Verse ' + chapter[2] : '');
    } else if (/^volume-\d+$/.test(id)) {
      const heading = element[2].match(/<h2[^>]*>(.*?)<\/h2>/);
      if (!heading) throw new Error('Missing volume heading: ' + id);
      label = plain(heading[1]);
    } else label = id.startsWith('preface-v') ? 'Preface · Verse ' + id.slice(9) : id === 'front-note' ? 'About this book' : id === 'appendix' ? 'Appendix: Sources' : plain(element[2]).slice(0, 100);
    return {label, preview: plain(element[2]).slice(0, 500)};
  }
  const sections = categories.map(([, id, name, body]) => {
    const articles = [...body.matchAll(/<article id="([^"]+)" data-search="([^"]*)">([\s\S]*?)<\/article>/g)].map(([, term, search, content]) => {
      const definition = content.match(/<p class="en" lang="en">([\s\S]*?)<\/p>/)?.[1];
      if (!definition) throw new Error('Missing definition: ' + term);
      const refs = [...content.matchAll(/<a href="maieutic_zh.html#([^"]*)"[\s\S]*?<\/a>/g)].map(([, target]) => {
        const {label, preview} = citation(target);
        return `<a href="../maieutic.html#${target}" title="${attr(preview)}">${label}</a>`;
      }).join(' ');
      if (!refs) throw new Error('Missing citations: ' + term);
      const related = [...content.matchAll(/<a href="#([^"]+)">.*?<\/a>/g)].map(([, target]) => {
        if (!names.has(target)) throw new Error('Missing related term: ' + target);
        return `<a href="#${target}">${names.get(target)}</a>`;
      }).join(', ');
      return `<article id="${term}" data-search="${search}"><h3>${names.get(term)}</h3><div class="defs"><p class="en" lang="en">${definition}</p></div><p class="refs"><span class="label">In the scripture: </span>${refs}</p>${related ? `<p class="see"><span class="label">See also: </span>${related}</p>` : ''}</article>`;
    }).join('\n');
    return `<section id="${id}" class="cat"><h2>${name}</h2>\n${articles}\n</section>`;
  }).join('\n');
  const theme = source.match(/<button type="button" class="theme-toggle"[\s\S]*?<\/button>/)[0];
  const scripts = source.slice(source.indexOf('<script src="assets/chrome.js"'), source.indexOf('<footer class="colophon">')).replace('src="assets/', 'src="../assets/');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Glossary · The Scripture of Many Voices</title>
${source.match(/<script>[\s\S]*?<\/script>/)[0]}
<link rel="stylesheet" href="../assets/read.css"></head>
<body class="glossary glossary-english"><a class="skip" href="#filter">Skip to search</a>
<div class="mast"><a class="mark" href="./">Maieutic</a><div class="mast-end"><nav aria-label="Editions"><a href="../maieutic.html">Scripture</a><a href="glossary.html" aria-current="page">English glossary</a><a href="../glossary.html" lang="zh-Hans">中文 / English</a><a href="history.html">History</a></nav><a class="site-version" href="history.html">v${version}</a>${theme}</div></div>
<nav class="sidetoc" aria-label="Contents" data-label="Contents"></nav><main><header><h1>Glossary<small>The Scripture of Many Voices</small></h1><p class="intro">All 78 key terms, with English definitions and links to the English scripture. Select a citation to read the passage; hover for a preview. A <a href="../glossary.html">Chinese–English edition</a> is also available.</p></header>
<div class="tools"><input id="filter" type="search" placeholder="Filter terms (English, Chinese or pinyin)" aria-label="Filter terms"><nav class="cats" aria-label="Categories">${categories.map(([, id, name]) => `<a href="#${id}">${name}</a>`).join('')}<a href="../maieutic.html">Return to scripture ↩</a></nav></div>
<section id="index"><h2>Index <small>78 terms</small></h2><ul class="index">${[...names].map(([id,name]) => `<li data-term="${id}"><a href="#${id}">${name}</a></li>`).join('\n')}</ul></section>
${sections}
<footer>Definitions summarize the scripture; where they differ, the <a href="../maieutic.html">scripture</a> prevails.</footer></main>
${scripts}<footer class="colophon"><a href="./">Maieutic</a> · <a href="../glossary.html" lang="zh-Hans">中文 / English</a> · <a href="history.html">History</a> · <a class="site-version" href="history.html">v${version}</a></footer></body></html>\n`;
}
