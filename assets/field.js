/* A quiet field of points. Lines appear when two points draw near.
   One still frame when the reader prefers reduced motion. */
(function () {
  var canvas = document.getElementById("field");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dpr = 1;
  var w = 0;
  var h = 0;
  var points = [];
  var raf = 0;
  var onscreen = true;

  function rand(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.max(28, Math.min(96, Math.round((w * h) / 16000)));
    var rnd = rand(20261130);
    points = [];
    for (var i = 0; i < count; i++) {
      points.push({
        x: rnd() * w,
        y: rnd() * h,
        vx: (rnd() - 0.5) * 0.28,
        vy: (rnd() - 0.5) * 0.28,
        r: rnd() * 1.35 + 0.45
      });
    }
  }

  function palette() {
    var night = document.documentElement.getAttribute("data-theme") !== "day";
    if (night) {
      return {
        glow0: "rgba(232, 206, 156, 0.20)",
        glow1: "rgba(232, 206, 156, 0.05)",
        line: "rgba(236, 220, 190, ",
        point: "rgba(246, 239, 226, 0.9)",
        lineMax: 0.34
      };
    }
    return {
      glow0: "rgba(140, 96, 48, 0.18)",
      glow1: "rgba(140, 96, 48, 0.05)",
      line: "rgba(90, 62, 32, ",
      point: "rgba(48, 34, 18, 0.72)",
      lineMax: 0.3
    };
  }

  function frame() {
    var tone = palette();
    ctx.clearRect(0, 0, w, h);
    var glow = ctx.createRadialGradient(w * 0.62, h * 0.38, 0, w * 0.62, h * 0.38, Math.max(w, h) * 0.62);
    glow.addColorStop(0, tone.glow0);
    glow.addColorStop(0.42, tone.glow1);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    var reach = Math.min(128, Math.max(78, w / 12));
    var i, j, p, q, dx, dy, dist, alpha;
    for (i = 0; i < points.length; i++) {
      p = points[i];
      if (!reduce) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
    }
    ctx.lineWidth = 1;
    for (i = 0; i < points.length; i++) {
      p = points[i];
      for (j = i + 1; j < points.length; j++) {
        q = points[j];
        dx = p.x - q.x;
        dy = p.y - q.y;
        if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
        dist = Math.hypot(dx, dy);
        if (dist < reach) {
          alpha = (1 - dist / reach) * tone.lineMax;
          ctx.strokeStyle = tone.line + alpha.toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = tone.point;
    for (i = 0; i < points.length; i++) {
      p = points[i];
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduce && onscreen) raf = window.requestAnimationFrame(frame);
  }

  function start() {
    window.cancelAnimationFrame(raf);
    frame();
  }

  resize();
  start();
  window.addEventListener("resize", function () {
    resize();
    start();
  });

  if (!reduce && "IntersectionObserver" in window) {
    var watcher = new IntersectionObserver(function (entries) {
      onscreen = entries[0].isIntersecting;
      if (onscreen) start();
      else window.cancelAnimationFrame(raf);
    });
    watcher.observe(canvas);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) window.cancelAnimationFrame(raf);
    else if (!reduce && onscreen) start();
  });

  document.addEventListener("themechange", function () { start(); });
})();
