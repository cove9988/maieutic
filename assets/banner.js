/* Message content lives in content/banner-messages.json. No automatic rotation. */
(function () {
  var script = document.currentScript;
  var configUrl = new URL('../content/banner-messages.json', script.src);
  var zh = document.documentElement.lang.toLowerCase().startsWith('zh');
  var words = zh ? {
    label: '公告', star: '☆ 在 GitHub 上加星 ↗', copy: '复制网站链接',
    copied: '链接已复制，可以分享了。', fallback: '请选中并复制此链接。',
    previous: '上一条公告', next: '下一条公告', dismiss: '关闭公告'
  } : {
    label: 'Announcements', star: '☆ Star on GitHub ↗', copy: 'Copy website link',
    copied: 'Website link copied — ready to share.', fallback: 'Select and copy this link.',
    previous: 'Previous announcement', next: 'Next announcement', dismiss: 'Dismiss announcements'
  };
  function safeUrl(value) {
    var url = new URL(value);
    if (url.protocol !== 'https:') throw new Error('Banner links must use HTTPS');
    return url.href;
  }
  function button(text, label, handler) {
    var el = document.createElement('button');
    el.type = 'button'; el.textContent = text;
    if (label) el.setAttribute('aria-label', label);
    el.addEventListener('click', handler);
    return el;
  }
  fetch(configUrl, { cache: 'no-cache' }).then(function (response) {
    if (!response.ok) throw new Error('Banner unavailable');
    return response.json();
  }).then(function (config) {
    if (!config.enabled || !Array.isArray(config.messages)) return;
    var messages = config.messages.filter(function (m) { return m && typeof m.en === 'string' && m.en.trim(); });
    if (!messages.length) return;
    var github = safeUrl(config.githubUrl), website = safeUrl(config.websiteUrl);
    var storageKey = 'maieutic-banner-dismissed';
    var revision = String(config.revision || '1');
    try { if (localStorage.getItem(storageKey) === revision) return; } catch (e) {}
    var bar = document.createElement('section');
    bar.className = 'announcement'; bar.setAttribute('aria-label', words.label);
    var message = document.createElement('p');
    message.className = 'announcement-message'; message.setAttribute('aria-live', 'polite');
    var index = 0;
    var counter = document.createElement('span'); counter.className = 'announcement-count';
    function render() {
      message.textContent = (zh && messages[index].zh) || messages[index].en;
      counter.textContent = (index + 1) + ' / ' + messages.length;
    }
    var actions = document.createElement('div'); actions.className = 'announcement-actions';
    var star = document.createElement('a');
    star.textContent = words.star; star.href = github; star.target = '_blank'; star.rel = 'noopener noreferrer';
    var status = document.createElement('p'); status.className = 'announcement-status'; status.setAttribute('role', 'status');
    var fallback = document.createElement('input');
    fallback.type = 'url'; fallback.value = website; fallback.readOnly = true; fallback.hidden = true;
    fallback.setAttribute('aria-label', words.copy);
    actions.append(star, button(words.copy, null, async function () {
      try { await navigator.clipboard.writeText(website); status.textContent = words.copied; }
      catch (e) { fallback.hidden = false; fallback.focus(); fallback.select(); status.textContent = words.fallback; }
    }));
    var controls = document.createElement('div'); controls.className = 'announcement-controls';
    if (messages.length > 1) {
      controls.append(button('‹', words.previous, function () { index = (index - 1 + messages.length) % messages.length; render(); }), counter,
        button('›', words.next, function () { index = (index + 1) % messages.length; render(); }));
    }
    controls.append(button('×', words.dismiss, function () {
      try { localStorage.setItem(storageKey, revision); } catch (e) {}
      bar.remove();
      var next = document.querySelector('.skip');
      if (next) next.focus();
    }));
    render(); bar.append(message, actions, controls, status, fallback);
    var skip = document.querySelector('.skip');
    if (skip) skip.after(bar); else document.body.prepend(bar);
  }).catch(function () { /* Reading stays available if the message file cannot load. */ });
})();
