/* shmouses.github.io: header state and mobile menu. */
(function () {
  "use strict";

  var head = document.querySelector(".site-head");
  if (head) {
    var onScroll = function () { head.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (!btn || !nav) return;

  var setOpen = function (open) {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };
  btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); btn.focus(); }
  });
  window.matchMedia("(min-width: 801px)").addEventListener("change", function (m) { if (m.matches) setOpen(false); });
})();

/* Harness dashboard filters: stage buttons and status chips. Without JS every card shows. */
(function () {
  "use strict";
  var root = document.querySelector("[data-filter-root]");
  if (!root) return;
  var cards = root.querySelectorAll(".hcard");
  var stages = root.querySelectorAll("[data-filter-stage]");
  var chips = root.querySelectorAll("[data-filter-status]");
  var countEl = root.querySelector("[data-filter-count]");
  var reset = root.querySelector("[data-filter-reset]");
  var state = { stage: null, status: "all" };
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  function apply() {
    var shown = 0;
    each(cards, function (c) {
      var ok = (!state.stage || c.getAttribute("data-stage") === state.stage) &&
               (state.status === "all" || c.getAttribute("data-status") === state.status);
      c.hidden = !ok;
      if (ok) shown++;
    });
    each(stages, function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-filter-stage") === state.stage)); });
    each(chips, function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-filter-status") === state.status)); });
    countEl.textContent = String(shown);
    var noun = root.querySelector("[data-filter-noun]");
    if (noun) noun.textContent = shown === 1 ? "harness" : "harnesses";
    reset.hidden = !(state.stage || state.status !== "all");
  }

  each(stages, function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-filter-stage");
      state.stage = state.stage === id ? null : id;
      apply();
    });
  });
  each(chips, function (b) {
    b.addEventListener("click", function () { state.status = b.getAttribute("data-filter-status"); apply(); });
  });
  reset.addEventListener("click", function () { state.stage = null; state.status = "all"; apply(); });
})();
