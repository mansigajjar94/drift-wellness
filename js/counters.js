/* ==========================================================================
   counters.js — gentle count-up for the quiet stat row.

   Numbers ease up to their target the first time the row scrolls into view.
   The easing is deliberately soft (ease-out) so figures *settle* rather than
   race — in keeping with the brand. Honours prefers-reduced-motion by
   snapping straight to the final value.

   Markup: <span class="count" data-target="120000" data-suffix="+">0</span>
   ========================================================================== */
(function () {
  "use strict";

  var counters = document.querySelectorAll(".count");
  if (!counters.length) return;

  var prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function format(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  function snap(el) {
    var target = parseFloat(el.getAttribute("data-target")) || 0;
    el.textContent = format(target) + (el.getAttribute("data-suffix") || "");
  }

  function animate(el) {
    var target = parseFloat(el.getAttribute("data-target")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1800;
    var start = null;

    function easeOut(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      el.textContent = format(target * easeOut(p)) + suffix;
      if (p < 1) window.requestAnimationFrame(step);
    }

    window.requestAnimationFrame(step);
  }

  if (prefersReduced || !("IntersectionObserver" in window)) {
    counters.forEach(snap);
    return;
  }

  var observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach(function (el) {
    observer.observe(el);
  });
})();
