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
  var heads = main.querySelectorAll(deep ? "h2, h3" : "h2");
  if (!heads.length) return;
  var ul = document.createElement("ul");
  var label = document.createElement("p");
  label.className = "sidetoc-label";
  label.textContent = rail.getAttribute("data-label") || "Contents";
  rail.appendChild(label);
  heads.forEach(function (heading) {
    if (heading.tagName === "H3" && heading.closest("#outline")) return;
    var section = heading.parentElement;
    var id = heading.id || (section && section.id);
    if (!id) return;
    var li = document.createElement("li");
    li.className = heading.tagName === "H2" ? "vol" : "ch";
    var link = document.createElement("a");
    link.href = "#" + id;
    link.textContent = heading.textContent.replace(/\s+/g, " ").trim();
    li.appendChild(link);
    if (heading.tagName === "H3") {
      var last = ul.lastElementChild;
      var sub = last && last.querySelector(":scope > ul");
      if (!sub) {
        sub = document.createElement("ul");
        if (last) last.appendChild(sub);
        else ul.appendChild(li);
      }
      if (sub.parentElement) sub.appendChild(li);
    } else {
      ul.appendChild(li);
    }
  });
  rail.appendChild(ul);

  var links = rail.querySelectorAll("a");
  var byId = {};
  links.forEach(function (link) {
    byId[link.getAttribute("href").slice(1)] = link;
  });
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
