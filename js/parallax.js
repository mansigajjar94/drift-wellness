/* ==========================================================================
   parallax.js — subtle, performant parallax.

   One scroll listener for the whole page, throttled through
   requestAnimationFrame. Elements opt in with `data-parallax="0.5"`,
   where the value is the speed multiplier (fraction of normal scroll).

   Disabled under 768px (touch scrolling makes parallax janky) and when
   the user prefers reduced motion.
   ========================================================================== */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  var items = [];
  var ticking = false;

  function collect() {
    items = Array.prototype.slice.call(
      document.querySelectorAll("[data-parallax]")
    );
  }

  function update() {
    var viewportH = window.innerHeight;

    items.forEach(function (el) {
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0;
      var rect = el.getBoundingClientRect();

      // Skip anything well off-screen.
      if (rect.bottom < -200 || rect.top > viewportH + 200) return;

      // Distance of the element's centre from the viewport centre.
      var fromCenter = rect.top + rect.height / 2 - viewportH / 2;
      var shift = fromCenter * speed * -0.18;

      el.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0)";
    });

    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }

  function enable() {
    collect();
    if (!items.length) return;
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function disable() {
    window.removeEventListener("scroll", onScroll);
    items.forEach(function (el) {
      el.style.transform = "";
    });
  }

  var active = false;

  function evaluate() {
    var shouldRun = window.innerWidth >= 768 && !prefersReduced;
    if (shouldRun && !active) {
      enable();
      active = true;
    } else if (!shouldRun && active) {
      disable();
      active = false;
    }
  }

  // Re-evaluate on resize (debounced) so rotating a tablet behaves.
  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(evaluate, 150);
  });

  evaluate();
})();
