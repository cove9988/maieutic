/* Message content lives in content/banner-messages.json. Automatic rotation pauses during interaction. */
(function () {
  var script = document.currentScript;
  var configUrl = new URL('../content/banner-messages.json', script.src);
  var zh = document.documentElement.lang.toLowerCase().startsWith('zh');
  var words = zh ? {
    label: '公告', star: '☆ 在 GitHub 上加星 ↗', copy: '复制网站链接',
    copied: '链接已复制，可以分享了。', fallback: '请选中并复制此链接。',
    previous: '上一条公告', next: '下一条公告', dismiss: '关闭公告', pause: '暂停轮播', resume: '继续轮播'
  } : {
    label: 'Announcements', star: '☆ Star on GitHub ↗', copy: 'Copy website link',
    copied: 'Website link copied — ready to share.', fallback: 'Select and copy this link.',
    previous: 'Previous announcement', next: 'Next announcement', dismiss: 'Dismiss announcements', pause: 'Pause rotation', resume: 'Resume rotation'
  };
  function safeUrl(value) {
    var url = new URL(value);
    if (url.protocol !== 'https:') throw new Error('Banner links must use HTTPS');
    return url.href;
  }
  function button(text, label, handler) {
    var el = document.createElement('button');
    el.type = 'button'; el.textContent = text;
    if (label === words.copy) { el.textContent = ''; el.className = 'announcement-copy'; var face = document.createElement('span'); face.className = 'copy-icon'; face.setAttribute('aria-hidden', 'true'); el.append(face); }
    if (label) { el.setAttribute('aria-label', label); el.title = label; }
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
    message.className = 'announcement-message'; message.setAttribute('aria-live', 'off');
    var index = 0;
    var timer, paused = false, hovering = false, focused = false, removed = false;
    var seconds = Number(config.rotationSeconds);
    var interval = Number.isFinite(seconds) && seconds >= 5 ? seconds * 1000 : 5000;
    function schedule() {
      clearTimeout(timer);
      var stopped = paused || hovering || focused || document.hidden || removed;
      message.setAttribute('aria-live', stopped ? 'polite' : 'off');
      if (stopped || messages.length < 2) return;
      timer = setTimeout(function () { index = (index + 1) % messages.length; render(); schedule(); }, interval);
    }
    function visibilityChanged() { schedule(); }
    bar.addEventListener('mouseenter', function () { hovering = true; schedule(); });
    bar.addEventListener('mouseleave', function () { hovering = false; schedule(); });
    bar.addEventListener('focusin', function () { focused = true; schedule(); });
    bar.addEventListener('focusout', function (event) { focused = bar.contains(event.relatedTarget); schedule(); });
    document.addEventListener('visibilitychange', visibilityChanged);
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
    actions.append(star, button('▢', words.copy, async function () {
      try { await navigator.clipboard.writeText(website); status.textContent = words.copied; }
      catch (e) { fallback.hidden = false; fallback.focus(); fallback.select(); status.textContent = words.fallback; }
    }));
    var controls = document.createElement('div'); controls.className = 'announcement-controls';
    if (messages.length > 1) {
      controls.append(button('‹', words.previous, function () { index = (index - 1 + messages.length) % messages.length; render(); schedule(); }), counter,
        button('›', words.next, function () { index = (index + 1) % messages.length; render(); schedule(); }));
    }
    if (messages.length > 1) {
      var pause = button('Ⅱ', words.pause, function () {
        paused = !paused;
        pause.textContent = paused ? '▶' : 'Ⅱ';
        pause.setAttribute('aria-label', paused ? words.resume : words.pause);
        pause.title = paused ? words.resume : words.pause;
        schedule();
      });
      controls.append(pause);
    }
    controls.append(button('×', words.dismiss, function () {
      try { localStorage.setItem(storageKey, revision); } catch (e) {}
      removed = true; clearTimeout(timer);
      document.removeEventListener('visibilitychange', visibilityChanged);
      bar.remove();
      var next = document.querySelector('.skip');
      if (next) next.focus();
    }));
    render(); bar.append(message, actions, controls, status, fallback);
    var skip = document.querySelector('.skip');
    var slot = document.querySelector('[data-announcement-slot]');
    if (slot) slot.append(bar);
    else if (skip) skip.after(bar);
    else document.body.prepend(bar);
    schedule();
  }).catch(function () { /* Reading stays available if the message file cannot load. */ });
})();
