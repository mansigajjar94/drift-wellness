/* ==========================================================================
   reveal.js — scroll-triggered reveals via Intersection Observer.

   Adds `.in-view` to any `.reveal` element once it enters the viewport.
   The class is added once and left in place — reveals never replay on
   scroll-up, which would feel fidgety and undermine the calm tone.

   Vanilla JS on purpose: Intersection Observer is the performant, modern
   approach and needs no library.
   ========================================================================== */
(function () {
  "use strict";

  var els = document.querySelectorAll(".reveal");
  if (!els.length) return;

  // No IO support, or user prefers reduced motion → just show everything.
  var prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!("IntersectionObserver" in window) || prefersReduced) {
    els.forEach(function (el) {
      el.classList.add("in-view");
      el.style.willChange = "auto";
    });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add("in-view");
        obs.unobserve(el);

        // Drop will-change once the transition has finished so the
        // compositor isn't holding layers it no longer needs.
        el.addEventListener(
          "transitionend",
          function () {
            el.style.willChange = "auto";
          },
          { once: true }
        );
      });
    },
    {
      threshold: 0.15,
      rootMargin: "0px 0px -80px 0px",
    }
  );

  els.forEach(function (el) {
    observer.observe(el);
  });
})();
