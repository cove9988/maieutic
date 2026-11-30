/* Theme toggle and the wide-screen contents rail.
   The early choice is made by a tiny script in each page head, before CSS. */
(function () {
  var key = "maieutic-theme";
  var root = document.documentElement;

  function current() {
    return root.getAttribute("data-theme") === "night" ? "night" : "day";
  }

  function stored() {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function paint(theme, save) {
    root.setAttribute("data-theme", theme);
    if (save) {
      try { localStorage.setItem(key, theme); } catch (e) {}
    }
    var night = theme === "night";
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      var toDay = btn.getAttribute("data-label-day") || "Switch to day";
      var toNight = btn.getAttribute("data-label-night") || "Switch to night";
      btn.setAttribute("aria-pressed", night ? "true" : "false");
      btn.setAttribute("aria-label", night ? toDay : toNight);
    });
    document.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
  }

  paint(current(), false);

  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      paint(current() === "night" ? "day" : "night", true);
    });
  });

  var media = window.matchMedia("(prefers-color-scheme: dark)");
  function onSystem(event) {
    var saved = stored();
    if (saved === "night" || saved === "day") return;
    paint(event.matches ? "night" : "day", false);
  }
  if (media.addEventListener) media.addEventListener("change", onSystem);
  else if (media.addListener) media.addListener(onSystem);

  var rail = document.querySelector(".sidetoc");
  var main = document.querySelector("main");
  if (!rail || !main) return;
  var deep = document.body.classList.contains("scripture");
  var isScripture = deep && !document.body.classList.contains("history") && !!main.querySelector('section[id^="volume-"]');
  var isZh = (root.getAttribute("lang") || "").toLowerCase().indexOf("zh") === 0;
  var ui = isZh ? {
    contents: "目录",
    toggleContents: "展开或收起目录",
    toggleVolume: function (title) { return "展开或收起「" + title + "」各章"; },
    prev: "上一章",
    next: "下一章",
    outline: "本卷纲目",
    chapterNav: "章节导航",
    preface: "序",
    appendix: "附：引用出处说明",
    copyVerse: function (n) { return "复制第 " + n + " 节链接"; },
    copied: "已复制"
  } : {
    contents: "Contents",
    toggleContents: "Toggle contents",
    toggleVolume: function (title) { return "Toggle chapters in " + title; },
    prev: "Previous",
    next: "Next",
    outline: "Volume outline",
    chapterNav: "Chapter navigation",
    preface: "Preface",
    appendix: "Appendix: Notes on Citations",
    copyVerse: function (n) { return "Copy link to verse " + n; },
    copied: "Copied"
  };

  var heads = main.querySelectorAll(deep ? "h2, h3" : "h2");
  if (!heads.length) return;
  var ul = document.createElement("ul");
  var label = document.createElement("p");
  label.className = "sidetoc-label";
  label.textContent = rail.getAttribute("data-label") || ui.contents;
  rail.appendChild(label);

  var volGroups = [];
  heads.forEach(function (heading) {
    if (heading.tagName === "H3" && heading.closest("#outline")) return;
    var section = heading.parentElement;
    var id = heading.id || (section && section.id);
    if (!id) return;
    var text = heading.textContent.replace(/\s+/g, " ").trim();
    var li = document.createElement("li");
    li.className = heading.tagName === "H2" ? "vol" : "ch";
    var link = document.createElement("a");
    link.href = "#" + id;
    link.textContent = text;
    if (heading.tagName === "H3") {
      li.appendChild(link);
      var last = volGroups[volGroups.length - 1];
      if (!last) {
        ul.appendChild(li);
        return;
      }
      if (!last.sub) {
        last.sub = document.createElement("ul");
        last.li.appendChild(last.sub);
      }
      last.sub.appendChild(li);
    } else {
      li.appendChild(link);
      ul.appendChild(li);
      volGroups.push({ id: id, title: text, li: li, link: link, sub: null, toggle: null });
    }
  });

  function setVolumeOpen(group, open, manual) {
    if (!group || !group.sub || !group.toggle) return;
    group.sub.hidden = !open;
    group.toggle.setAttribute("aria-expanded", open ? "true" : "false");
    group.li.classList.toggle("is-open", open);
    if (manual) group.li.dataset.manual = open ? "open" : "closed";
  }

  if (isScripture) {
    volGroups.forEach(function (group) {
      if (!group.sub) return;
      group.li.classList.add("has-sub");
      var subId = "toc-sub-" + group.id;
      group.sub.id = subId;
      group.sub.className = "toc-sub";
      group.sub.hidden = true;

      var row = document.createElement("div");
      row.className = "toc-vol-head";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toc-vol-toggle";
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", subId);
      btn.setAttribute("aria-label", ui.toggleVolume(group.title));
      btn.innerHTML = '<svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M4 2.5L8 6L4 9.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      var count = document.createElement("span");
      count.className = "toc-vol-count";
      count.setAttribute("aria-hidden", "true");
      count.textContent = String(group.sub.children.length);

      group.li.insertBefore(row, group.link);
      row.appendChild(btn);
      row.appendChild(group.link);
      row.appendChild(count);
      group.toggle = btn;

      btn.addEventListener("click", function () {
        setVolumeOpen(group, group.sub.hidden, true);
      });
      group.link.addEventListener("click", function () {
        setVolumeOpen(group, true, false);
      });
    });
  }

  rail.appendChild(ul);

  var mast = document.querySelector(".mast");
  var tocToggle = null;
  var tocBackdrop = null;

  function closeDrawer(restoreFocus) {
    if (!tocToggle || !rail.classList.contains("is-open")) return;
    rail.classList.remove("is-open");
    rail.style.top = "";
    if (tocBackdrop) {
      tocBackdrop.hidden = true;
      tocBackdrop.style.top = "";
    }
    tocToggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) tocToggle.focus();
  }

  if (isScripture && mast) {
    var mastEnd = mast.querySelector(".mast-end");
    var themeBtn = mast.querySelector("[data-theme-toggle]");
    if (mastEnd) {
      tocToggle = document.createElement("button");
      tocToggle.type = "button";
      tocToggle.className = "toc-drawer-btn";
      tocToggle.setAttribute("data-toc-toggle", "");
      tocToggle.setAttribute("aria-expanded", "false");
      tocToggle.setAttribute("aria-label", ui.toggleContents);
      tocToggle.title = ui.contents;
      tocToggle.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M5 7h14M5 12h10M5 17h12"/></svg>';
      mastEnd.insertBefore(tocToggle, themeBtn || null);

      tocBackdrop = document.createElement("div");
      tocBackdrop.className = "toc-backdrop";
      tocBackdrop.hidden = true;
      rail.insertAdjacentElement("afterend", tocBackdrop);

      tocToggle.addEventListener("click", function () {
        var opening = !rail.classList.contains("is-open");
        if (opening) {
          var topPx = Math.max(0, Math.round(mast.getBoundingClientRect().bottom)) + "px";
          rail.style.top = topPx;
          tocBackdrop.style.top = topPx;
        } else {
          rail.style.top = "";
          tocBackdrop.style.top = "";
        }
        rail.classList.toggle("is-open", opening);
        tocBackdrop.hidden = !opening;
        tocToggle.setAttribute("aria-expanded", opening ? "true" : "false");
        if (opening) {
          var targetLink = rail.querySelector('a[aria-current="location"]') || rail.querySelector("a");
          if (targetLink) targetLink.focus();
        }
      });

      tocBackdrop.addEventListener("click", function () { closeDrawer(false); });
      rail.addEventListener("click", function (event) {
        if (event.target.closest("a") && rail.classList.contains("is-open")) {
          closeDrawer(false);
        }
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeDrawer(true);
      });
    }

    var progressWrap = document.createElement("div");
    progressWrap.className = "read-progress";
    progressWrap.setAttribute("aria-hidden", "true");
    var progressFill = document.createElement("div");
    progressFill.className = "read-progress-fill";
    progressWrap.appendChild(progressFill);
    mast.appendChild(progressWrap);

    var progressRaf = 0;
    function updateProgress() {
      progressRaf = 0;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var pct = Math.max(0, Math.min(100, (window.scrollY / max) * 100));
      progressFill.style.width = pct.toFixed(2) + "%";
    }
    function scheduleProgress() {
      if (!progressRaf) progressRaf = window.requestAnimationFrame(updateProgress);
    }
    window.addEventListener("scroll", scheduleProgress, { passive: true });
    window.addEventListener("resize", scheduleProgress, { passive: true });
    window.addEventListener("hashchange", scheduleProgress);
    updateProgress();

    var chapters = Array.prototype.slice.call(main.querySelectorAll('section[id^="volume-"] > section[id*="-chapter-"]'));
    var preface = document.getElementById("preface");
    var appendix = document.getElementById("appendix");

    var navIcons = {
      prev: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M19 12H5M11 6l-6 6 6 6"/></svg>',
      outline: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="5.5" cy="7" r="1" fill="currentColor"/><circle cx="5.5" cy="12" r="1" fill="currentColor"/><circle cx="5.5" cy="17" r="1" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M9.5 7h9.5M9.5 12h9.5M9.5 17h9.5"/></svg>',
      next: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/></svg>'
    };

    function navEntry(target, currentVol, dir) {
      if (!target) return null;
      if (target === preface) return { href: "#preface", dir: dir, vol: "", title: ui.preface };
      if (target === appendix) return { href: "#appendix", dir: dir, vol: "", title: ui.appendix };
      var h3 = target.querySelector("h3");
      var targetVol = target.parentElement;
      var volText = "";
      if (targetVol && targetVol !== currentVol) {
        var h2 = targetVol.querySelector("h2");
        if (h2) volText = h2.textContent.replace(/\s+/g, " ").trim();
      }
      return {
        href: "#" + target.id,
        dir: dir,
        vol: volText,
        title: h3 ? h3.textContent.replace(/\s+/g, " ").trim() : target.id
      };
    }

    function buildNavLink(cls, info) {
      var a = document.createElement("a");
      a.className = cls;
      a.href = info.href;
      var label = (info.dir === "prev" ? ui.prev : ui.next) + (isZh ? "：" : ": ") + (info.vol ? info.vol + " · " : "") + info.title;
      a.setAttribute("aria-label", label);
      a.title = label;
      a.innerHTML = navIcons[info.dir];
      return a;
    }

    chapters.forEach(function (chapter, idx) {
      var vol = chapter.parentElement;
      var volNum = vol ? vol.id.replace("volume-", "") : "";
      var nav = document.createElement("nav");
      nav.className = "chapter-nav";
      nav.setAttribute("aria-label", ui.chapterNav);

      var prevInfo = navEntry(idx > 0 ? chapters[idx - 1] : preface, vol, "prev");
      var nextInfo = navEntry(idx < chapters.length - 1 ? chapters[idx + 1] : appendix, vol, "next");

      if (prevInfo) nav.appendChild(buildNavLink("ch-prev", prevInfo));
      else nav.appendChild(document.createElement("span"));

      if (volNum) {
        var outlineLink = document.createElement("a");
        outlineLink.className = "ch-outline";
        outlineLink.href = "#outline-" + volNum;
        outlineLink.setAttribute("aria-label", ui.outline);
        outlineLink.title = ui.outline;
        outlineLink.innerHTML = navIcons.outline;
        nav.appendChild(outlineLink);
      } else {
        nav.appendChild(document.createElement("span"));
      }

      if (nextInfo) nav.appendChild(buildNavLink("ch-next", nextInfo));
      else nav.appendChild(document.createElement("span"));

      chapter.appendChild(nav);
    });

    var verseStatus = document.createElement("span");
    verseStatus.className = "visually-hidden";
    verseStatus.setAttribute("aria-live", "polite");
    main.appendChild(verseStatus);

    main.querySelectorAll("p.verse[id]").forEach(function (verse) {
      var numEl = verse.querySelector(".verse-number");
      var num = numEl ? numEl.textContent.trim() : "";
      var anchor = document.createElement("a");
      anchor.className = "verse-link";
      anchor.href = "#" + verse.id;
      anchor.setAttribute("aria-label", ui.copyVerse(num || verse.id));
      anchor.title = ui.copyVerse(num || verse.id);
      anchor.textContent = "§";
      verse.appendChild(document.createTextNode("\u2060"));
      verse.appendChild(anchor);
    });

    var copyTimer = 0;
    main.addEventListener("click", function (event) {
      var link = event.target.closest("a.verse-link");
      if (!link) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      var href = link.getAttribute("href");
      var fullUrl = new URL(href, location.href).href;
      function markCopied() {
        main.querySelectorAll("a.verse-link.is-copied").forEach(function (el) {
          el.classList.remove("is-copied");
        });
        link.setAttribute("data-copied-label", ui.copied);
        link.classList.add("is-copied");
        verseStatus.textContent = ui.copied;
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          link.classList.remove("is-copied");
          verseStatus.textContent = "";
        }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(fullUrl).then(markCopied, function () {});
      }
    });
  }

  var links = rail.querySelectorAll("a");
  var byId = {};
  var volById = {};
  volGroups.forEach(function (g) {
    volById[g.id] = g;
    if (g.sub) {
      g.sub.querySelectorAll("a").forEach(function (a) {
        volById[a.getAttribute("href").slice(1)] = g;
      });
    }
  });
  links.forEach(function (link) {
    byId[link.getAttribute("href").slice(1)] = link;
  });

  if (isScripture) {
    var tocTargets = [];
    main.querySelectorAll("section[id]").forEach(function (section) {
      if (byId[section.id]) tocTargets.push({ id: section.id, el: section });
    });
    var activeId = "";
    var activeGroup = null;
    var scrollRaf = 0;

    function syncActive() {
      scrollRaf = 0;
      var top = mast ? mast.getBoundingClientRect().bottom : 0;
      var cutoff = top + 36;
      var nextId = "";
      var hashId = location.hash ? location.hash.slice(1) : "";
      if (hashId && byId[hashId]) {
        var hashEl = document.getElementById(hashId);
        if (hashEl) {
          var rect = hashEl.getBoundingClientRect();
          if (rect.top >= top - 4 && rect.top <= top + 72) nextId = hashId;
        }
      }
      if (!nextId) {
        for (var i = tocTargets.length - 1; i >= 0; i--) {
          if (tocTargets[i].el.getBoundingClientRect().top <= cutoff) {
            nextId = tocTargets[i].id;
            break;
          }
        }
      }
      if (!nextId && tocTargets.length) nextId = tocTargets[0].id;
      if (nextId === activeId) return;
      activeId = nextId;
      links.forEach(function (link) { link.removeAttribute("aria-current"); });
      if (byId[activeId]) {
        byId[activeId].setAttribute("aria-current", "location");
        var nextGroup = volById[activeId] || null;
        if (nextGroup !== activeGroup) {
          if (activeGroup && activeGroup.li.dataset.manual !== "open") {
            setVolumeOpen(activeGroup, false, false);
          }
          if (nextGroup && nextGroup.sub) {
            setVolumeOpen(nextGroup, true, false);
          }
          activeGroup = nextGroup;
        }
        if (rail.offsetParent !== null && !rail.matches(":hover")) {
          byId[activeId].scrollIntoView({ block: "nearest" });
        }
      }
    }

    function scheduleActive() {
      if (!scrollRaf) scrollRaf = window.requestAnimationFrame(syncActive);
    }

    window.addEventListener("scroll", scheduleActive, { passive: true });
    window.addEventListener("resize", scheduleActive, { passive: true });
    window.addEventListener("hashchange", syncActive);
    syncActive();
    return;
  }

  if (!("IntersectionObserver" in window)) return;
  var currentId = "";
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var id = entry.target.id;
      if (!byId[id] || id === currentId) return;
      currentId = id;
      links.forEach(function (link) { link.removeAttribute("aria-current"); });
      byId[id].setAttribute("aria-current", "location");
    });
  }, { rootMargin: "-15% 0px -72% 0px", threshold: 0 });
  main.querySelectorAll("section[id], article[id]").forEach(function (section) {
    if (byId[section.id]) observer.observe(section);
  });
})();
