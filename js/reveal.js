/* ==========================================================================
   reveal.js — scroll-triggered reveals.

   Primary mechanism: IntersectionObserver adds `.in-view` to any `.reveal`
   element as it enters the viewport. The class is added once and left in
   place — reveals never replay on scroll-up, which would feel fidgety.

   Safety net: some environments don't deliver IO callbacks reliably
   (backgrounded/throttled tabs, embedded previews). Because `.reveal` /
   `.img-reveal` start *hidden*, a missed callback would leave content blank
   forever. So a manual `sweep()` — a plain getBoundingClientRect check — also
   reveals anything in view, and runs on load, after a short delay, and on a
   `setTimeout`-throttled scroll (not rAF, which is paused in hidden tabs).
   In a healthy foreground browser IO does all the work and the sweep is a
   harmless, idempotent backstop.
   ========================================================================== */
(function () {
  "use strict";

  var els = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (!els.length) return;

  var prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function reveal(el) {
    if (el.classList.contains("in-view")) return;
    el.classList.add("in-view");
    // Drop will-change once the transition finishes so the compositor isn't
    // holding layers it no longer needs.
    el.addEventListener(
      "transitionend",
      function () { el.style.willChange = "auto"; },
      { once: true }
    );
  }

  // No IO support, or reduced motion → just show everything, no animation.
  if (!("IntersectionObserver" in window) || prefersReduced) {
    els.forEach(function (el) { el.classList.add("in-view"); el.style.willChange = "auto"; });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -80px 0px" }
  );

  els.forEach(function (el) { observer.observe(el); });

  /* ---- Safety-net sweep -------------------------------------------------- */
  var pending = els.slice();

  function inViewport(el) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    // Match the observer's feel: a little into view from the bottom.
    return r.top < vh - 60 && r.bottom > 0;
  }

  function sweep() {
    pending = pending.filter(function (el) {
      if (el.classList.contains("in-view")) return false;
      if (inViewport(el)) { reveal(el); observer.unobserve(el); return false; }
      return true;
    });
    if (!pending.length) window.removeEventListener("scroll", onScroll);
  }

  var scheduled = false;
  function onScroll() {
    if (scheduled) return;
    scheduled = true;
    // setTimeout (not rAF) so the fallback still fires in a throttled/hidden tab.
    window.setTimeout(function () { scheduled = false; sweep(); }, 120);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("load", sweep);
  window.setTimeout(sweep, 1200); // catch the initial viewport even if IO is quiet
})();
