/* shmouses.github.io: header state, mobile menu, and the spectrum instrument. */
(function () {
  "use strict";

  /* Header border once the page scrolls. */
  var head = document.querySelector(".site-head");
  if (head) {
    var onScroll = function () { head.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile menu. */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (btn && nav) {
    var setOpen = function (open) {
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
    };
    btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); btn.focus(); } });
    window.matchMedia("(min-width: 761px)").addEventListener("change", function (m) { if (m.matches) setOpen(false); });
  }

  /* The instrument.
     A measured spectrum is the true peaks blurred by the instrument response, sat on a
     decaying background, plus noise. Deconvolution narrows the response back toward zero.
     Each peak is Gaussian, so blurring by a Gaussian kernel stays analytic. */
  var plot = document.querySelector("[data-spectrum]");
  if (!plot) return;

  var canvas = plot.querySelector("canvas");
  var readout = plot.querySelector(".scope-readout");
  var ctx = canvas.getContext("2d");
  var css = getComputedStyle(document.documentElement);
  var C = {
    raw: css.getPropertyValue("--raw").trim() || "#e8a33d",
    sig: css.getPropertyValue("--signal").trim() || "#3ddbd9",
    rule: css.getPropertyValue("--rule-strong").trim() || "#2a3850",
    muted: css.getPropertyValue("--muted").trim() || "#8d99b0"
  };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var E0 = 0, E1 = 50, N = 640;
  var peaks = [
    { c: 5.2, a: 0.34, w: 0.35 },
    { c: 8.9, a: 0.52, w: 0.30 },
    { c: 11.4, a: 0.40, w: 0.28 },
    { c: 16.8, a: 1.00, w: 0.45 },
    { c: 19.6, a: 0.46, w: 0.32 },
    { c: 23.3, a: 0.62, w: 0.40 },
    { c: 27.4, a: 0.30, w: 0.30 },
    { c: 33.6, a: 0.74, w: 0.38 },
    { c: 36.1, a: 0.36, w: 0.30 },
    { c: 41.8, a: 0.48, w: 0.42 },
    { c: 46.3, a: 0.26, w: 0.34 }
  ];
  var SIG_BROAD = 1.6;

  /* Seeded noise so the trace is the same on every visit. */
  var noise = new Float32Array(N);
  var seed = 7;
  var rand = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (var i = 0; i < N; i++) {
    var u = rand() || 1e-9, v = rand();
    noise[i] = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  /* Light smoothing so noise reads as detector noise, not static. */
  var sm = new Float32Array(N);
  for (i = 0; i < N; i++) sm[i] = (noise[Math.max(0, i - 1)] + noise[i] * 2 + noise[Math.min(N - 1, i + 1)]) / 4;
  noise = sm;

  function eAt(i) { return E0 + (E1 - E0) * i / (N - 1); }
  function background(e) { return 0.22 * Math.exp(-e / 14) + 0.04; }
  function blurred(e, sk) {
    var y = 0;
    for (var k = 0; k < peaks.length; k++) {
      var p = peaks[k], s = Math.sqrt(p.w * p.w + sk * sk), d = (e - p.c) / s;
      y += p.a * (p.w / s) * Math.exp(-0.5 * d * d);
    }
    return y;
  }

  var rawY = new Float32Array(N);
  for (i = 0; i < N; i++) rawY[i] = blurred(eAt(i), SIG_BROAD) * 1.9 + background(eAt(i)) + noise[i] * 0.018;

  var W = 0, H = 0, dpr = 1;
  var state = { mode: "both", t: reduce ? 1 : 0, rawReveal: reduce ? 1 : 0, hover: -1 };
  var PAD = { l: 0, r: 0, t: 28, b: 34 };

  function resize() {
    var r = plot.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    draw();
  }

  function x(i) { return PAD.l + (W - PAD.l - PAD.r) * i / (N - 1); }
  function y(v) { return H - PAD.b - (H - PAD.t - PAD.b) * (v / 1.08); }

  function path(arr, upto) {
    ctx.beginPath();
    var n = Math.max(2, Math.floor(upto * N));
    for (var j = 0; j < n; j++) {
      var X = x(j), Y = y(arr[j]);
      if (j === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    }
    return n;
  }

  function recovered(t) {
    var sk = SIG_BROAD * (1 - t) + 0.02 * t;
    var gain = 1.9 * (1 - t) + 1 * t;
    var out = new Float32Array(N);
    for (var j = 0; j < N; j++) {
      var e = eAt(j);
      out[j] = blurred(e, sk) * gain + background(e) * (1 - t) + noise[j] * 0.018 * (1 - t) * (1 - t);
    }
    return out;
  }

  var recCache = null, recT = -1;

  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    /* Axis ticks. */
    ctx.font = "500 11.5px " + (css.getPropertyValue("--mono").trim() || "monospace");
    ctx.fillStyle = C.muted;
    ctx.textBaseline = "alphabetic";
    for (var e = 0; e <= 50; e += 10) {
      var xi = (e - E0) / (E1 - E0) * (N - 1);
      var X = x(xi);
      ctx.strokeStyle = C.rule;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(X + .5, H - PAD.b); ctx.lineTo(X + .5, H - PAD.b + 6); ctx.stroke();
      ctx.textAlign = e === 0 ? "left" : e === 50 ? "right" : "center";
      ctx.fillText(e === 50 ? "50 eV" : String(e), e === 0 ? X + 8 : e === 50 ? X - 8 : X, H - 12);
    }
    ctx.textAlign = "left";
    ctx.strokeStyle = C.rule;
    ctx.beginPath(); ctx.moveTo(0, H - PAD.b + .5); ctx.lineTo(W, H - PAD.b + .5); ctx.stroke();

    var showRaw = state.mode !== "recovered";
    var showRec = state.mode !== "measured";

    if (showRaw) {
      ctx.globalAlpha = state.mode === "both" ? 0.75 : 1;
      path(rawY, state.rawReveal);
      ctx.strokeStyle = C.raw;
      ctx.lineWidth = 1.25;
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    if (showRec && state.rawReveal >= 1) {
      if (recT !== state.t) { recCache = recovered(ease(state.t)); recT = state.t; }
      var n = path(recCache, 1);
      ctx.lineTo(x(n - 1), y(0)); ctx.lineTo(x(0), y(0)); ctx.closePath();
      var g = ctx.createLinearGradient(0, PAD.t, 0, H - PAD.b);
      g.addColorStop(0, hexA(C.sig, 0.22 * state.t));
      g.addColorStop(1, hexA(C.sig, 0));
      ctx.fillStyle = g;
      ctx.fill();
      path(recCache, 1);
      ctx.strokeStyle = C.sig;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (state.hover >= 0) {
      var hx = x(state.hover);
      ctx.strokeStyle = hexA(C.muted, 0.5);
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(hx + .5, PAD.t - 10); ctx.lineTo(hx + .5, H - PAD.b); ctx.stroke();
      ctx.setLineDash([]);
      var arr = showRec && recCache ? recCache : rawY;
      ctx.fillStyle = showRec ? C.sig : C.raw;
      ctx.beginPath(); ctx.arc(hx, y(arr[state.hover]), 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function hexA(hex, a) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(h, 16);
    return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
  }

  function setReadout(i) {
    if (!readout) return;
    if (i < 0) { readout.textContent = "Hover to read the trace"; return; }
    var arr = state.mode !== "measured" && recCache ? recCache : rawY;
    readout.innerHTML = "E <b>" + eAt(i).toFixed(1) + "</b> eV &nbsp; I <b>" + Math.max(0, arr[i]).toFixed(2) + "</b>";
  }

  /* One orchestrated moment: the measured trace draws, then deconvolves. */
  function play() {
    if (reduce) { state.t = 1; state.rawReveal = 1; draw(); return; }
    var start = null;
    var T1 = 1100, HOLD = 350, T2 = 1700;
    function frame(ts) {
      if (start === null) start = ts;
      var el = ts - start;
      state.rawReveal = Math.min(1, el / T1);
      state.t = Math.max(0, Math.min(1, (el - T1 - HOLD) / T2));
      draw();
      if (el < T1 + HOLD + T2) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  plot.addEventListener("pointermove", function (e) {
    var r = canvas.getBoundingClientRect();
    var i = Math.round((e.clientX - r.left - PAD.l) / (r.width - PAD.l - PAD.r) * (N - 1));
    state.hover = Math.max(0, Math.min(N - 1, i));
    setReadout(state.hover);
    draw();
  });
  plot.addEventListener("pointerleave", function () { state.hover = -1; setReadout(-1); draw(); });

  var toggles = document.querySelectorAll("[data-mode]");
  Array.prototype.forEach.call(toggles, function (b) {
    b.addEventListener("click", function () {
      state.mode = b.getAttribute("data-mode");
      Array.prototype.forEach.call(toggles, function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      if (state.mode !== "measured" && state.t < 1 && !reduce) {
        state.rawReveal = 1;
        var s = null, from = state.t;
        var step = function (ts) { if (s === null) s = ts; state.t = Math.min(1, from + (ts - s) / 1200); draw(); if (state.t < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      } else draw();
    });
  });

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(plot);
  else window.addEventListener("resize", resize);
  resize();
  setReadout(-1);

  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { io.disconnect(); play(); }
    }, { threshold: 0.35 });
    io.observe(plot);
  } else play();
})();
