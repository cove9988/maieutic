(function () {
  "use strict";

  var links = Array.from(document.querySelectorAll("a[data-edition-switch]"));
  var mast = document.querySelector(".mast");
  var sharedId = /^(?:front-note|preface(?:-v\d+)?|outline(?:-\d+)?|volume-\d+(?:-chapter-\d+(?:-v\d+)?)?|appendix)$/;
  var passages = Array.from(document.querySelectorAll("main [id]")).filter(function (el) {
    return sharedId.test(el.id);
  });

  function position() {
    var top = mast ? mast.getBoundingClientRect().bottom : 0;
    var target = document.getElementById(location.hash.slice(1));
    if (target && sharedId.test(target.id)) {
      var y = target.getBoundingClientRect().top;
      // Fragment navigation applies both the root's padding and the target's margin.
      var landing = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)
        + (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
      if (Math.abs(y - landing) <= 2 || (y >= top - 2 && y <= top + 36)) return target.id;
    }

    // Heading and verse starts are in document order. Pick the latest one
    // at the reading line just below the sticky masthead.
    var low = 0, high = passages.length;
    while (low < high) {
      var mid = (low + high) >>> 1;
      if (passages[mid].getBoundingClientRect().top <= top + 16) low = mid + 1;
      else high = mid;
    }
    return low ? passages[low - 1].id : "";
  }

  links.forEach(function (link) {
    var edition = link.getAttribute("href");
    function sync() {
      var id = position();
      link.setAttribute("href", edition + (id ? "#" + id : ""));
    }
    // Keep the native link behavior for keyboard, modified clicks and menus.
    ["pointerenter", "focus", "click", "auxclick", "contextmenu"].forEach(function (type) {
      link.addEventListener(type, sync);
    });
    window.addEventListener("hashchange", sync);
    sync();
  });
})();
