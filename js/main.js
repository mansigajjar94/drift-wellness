/* ==========================================================================
   main.js

   jQuery handles ergonomic DOM work (nav state, mobile menu, smooth scroll,
   pricing toggle). Vanilla JS handles the performance-sensitive, animation-
   loop work (breathing engine, cursor glow, scroll progress) where a library
   would only add overhead.
   ========================================================================== */
(function ($) {
  "use strict";

  var prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* =======================================================================
     Breathing engine — the signature interaction.
     A real inhale / hold / exhale / hold cycle drives a CSS custom property
     (--breath-scale) and the phase label. Exhale is longer than inhale on
     purpose: a longer out-breath is what actually settles the nervous system,
     so the site's centrepiece does the thing the product promises.
     ======================================================================= */
  function initBreath() {
    var el = document.querySelector("[data-breath]");
    if (!el) return;
    var labelEl = el.querySelector(".breath__label");
    var hintEl = el.querySelector(".breath__hint");

    var MIN = 0.74, MAX = 1.0;
    var PH = [
      { name: "inhale",  dur: 4000, label: "breathe in"  },
      { name: "holdIn",  dur: 1600, label: "hold"        },
      { name: "exhale",  dur: 6000, label: "breathe out" },
      { name: "holdOut", dur: 1600, label: "hold"        },
    ];
    var TOTAL = PH.reduce(function (s, p) { return s + p.dur; }, 0);

    // Reduced motion → static, decorative orb. Disable the control so we don't
    // offer a toggle that animates against the user's stated preference.
    if (prefersReduced) {
      el.style.setProperty("--breath-scale", "0.9");
      if (labelEl) labelEl.textContent = "breathe";
      if (hintEl) hintEl.textContent = "";
      el.disabled = true;
      el.setAttribute("aria-hidden", "true");
      return;
    }

    function easeInOutSine(x) { return -(Math.cos(Math.PI * x) - 1) / 2; }

    var currentLabel = null;
    function setLabel(text) {
      if (text === currentLabel || !labelEl) return;
      currentLabel = text;
      labelEl.style.opacity = "0";
      window.setTimeout(function () {
        labelEl.textContent = text;
        labelEl.style.opacity = "1";
      }, 260);
    }

    function render(t) {
      var acc = 0, scale = MIN, phase = PH[0];
      for (var i = 0; i < PH.length; i++) {
        phase = PH[i];
        if (t < acc + phase.dur) {
          var p = (t - acc) / phase.dur;
          if (phase.name === "inhale") scale = MIN + (MAX - MIN) * easeInOutSine(p);
          else if (phase.name === "exhale") scale = MAX - (MAX - MIN) * easeInOutSine(p);
          else if (phase.name === "holdIn") scale = MAX;
          else scale = MIN;
          break;
        }
        acc += phase.dur;
      }
      el.style.setProperty("--breath-scale", scale.toFixed(4));
      setLabel(phase.label);
    }

    var running = false, rafId = null, elapsed = 0, lastTs = null;

    function frame(ts) {
      if (lastTs === null) lastTs = ts;
      elapsed += ts - lastTs;
      lastTs = ts;
      render(elapsed % TOTAL);
      rafId = window.requestAnimationFrame(frame);
    }

    function play() {
      if (running) return;
      running = true;
      lastTs = null;
      elapsed = 0; // each resume begins a fresh inhale from rest — seamless
      el.classList.remove("is-paused");
      el.setAttribute("aria-pressed", "true");
      el.setAttribute("aria-label", "Pause the breathing guide");
      if (hintEl) hintEl.textContent = "follow along, if you like";
      rafId = window.requestAnimationFrame(frame);
    }

    function pause() {
      if (!running) return;
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = null;
      el.classList.add("is-paused");          // enables the transform transition
      el.style.setProperty("--breath-scale", MIN.toFixed(4)); // ease to rest
      el.setAttribute("aria-pressed", "false");
      el.setAttribute("aria-label", "Resume the breathing guide");
      currentLabel = "paused";
      if (labelEl) labelEl.textContent = "paused";
      if (hintEl) hintEl.textContent = "paused — tap to resume";
    }

    el.addEventListener("click", function () {
      running ? pause() : play();
    });

    play(); // autoplay sets the meditative tone on load
  }

  /* =======================================================================
     Cursor glow — a soft sage orb that *drifts* behind the cursor with lag.
     The lerp factor is low so it trails gently rather than snapping — the
     motion is the brand. Desktop + fine-pointer + motion-allowed only.
     ======================================================================= */
  function initCursorGlow() {
    var glow = document.getElementById("cursor-glow");
    if (!glow || prefersReduced) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    var tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    var cx = tx, cy = ty;
    var moved = false;

    window.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!moved) { moved = true; glow.classList.add("is-visible"); }
    }, { passive: true });

    (function loop() {
      cx += (tx - cx) * 0.085;
      cy += (ty - cy) * 0.085;
      glow.style.transform = "translate3d(" + cx.toFixed(2) + "px," + cy.toFixed(2) + "px,0)";
      window.requestAnimationFrame(loop);
    })();
  }

  /* =======================================================================
     jQuery-driven interactions
     ======================================================================= */
  $(function () {
    var $body = $("body");
    var $nav = $("#nav");
    var $toggle = $("#nav-toggle");
    var $mobileMenu = $("#mobile-menu");
    var $progress = $("#scroll-progress");

    // Flip .loaded to trigger the on-load reveals. Prefer rAF (one paint
    // first, so the transition fires instead of being skipped), but fall back
    // to a timeout: rAF is paused in background tabs, and we never want copy
    // stranded at opacity:0 if the page loads while hidden.
    var loaded = false;
    function markLoaded() { if (!loaded) { loaded = true; $body.addClass("loaded"); } }
    window.requestAnimationFrame(markLoaded);
    window.setTimeout(markLoaded, 120);

    initBreath();
    initCursorGlow();

    /* --- Scroll-driven: nav state + progress bar (one rAF) -------------- */
    var docEl = document.documentElement;
    var ticking = false;
    function onScrollFrame() {
      var y = window.pageYOffset || docEl.scrollTop;
      $nav.toggleClass("scrolled", y > 80);

      var max = docEl.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(y / max, 1) : 0;
      $progress.css("transform", "scaleX(" + p.toFixed(4) + ")");

      ticking = false;
    }
    $(window).on("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(onScrollFrame); ticking = true; }
    });
    onScrollFrame();

    /* --- Mobile menu (with focus trap + focus return) ------------------- */
    var $menuLinks = $mobileMenu.find("a");

    function closeMenu(returnFocus) {
      $toggle.removeClass("open").attr("aria-expanded", "false");
      $mobileMenu.removeClass("open");
      $body.css("overflow", "");
      // Return focus to the toggle so keyboard users aren't dropped at the
      // top of the document. Skipped when a menu link was tapped (the page is
      // scrolling to that section, which should own focus).
      if (returnFocus !== false && $toggle[0]) $toggle[0].focus();
    }
    function openMenu() {
      $toggle.addClass("open").attr("aria-expanded", "true");
      $mobileMenu.addClass("open");
      $body.css("overflow", "hidden");
      // Force a style recalc so the panel's visibility:visible has applied,
      // then move focus natively (jQuery .trigger('focus') is unreliable right
      // after a visibility toggle).
      void $mobileMenu[0].offsetHeight;
      if ($menuLinks[0]) $menuLinks[0].focus();
    }
    $toggle.on("click", function () {
      $mobileMenu.hasClass("open") ? closeMenu() : openMenu();
    });
    $mobileMenu.on("click", "a", function () { closeMenu(false); });

    $(document).on("keydown", function (e) {
      if (!$mobileMenu.hasClass("open")) return;
      if (e.key === "Escape") { closeMenu(); return; }
      if (e.key !== "Tab") return;
      // Trap Tab within the toggle + menu links while the overlay is open.
      var $f = $toggle.add($menuLinks);
      var first = $f.first()[0], last = $f.last()[0];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    /* --- Skip link: jump + move focus into <main> ----------------------- */
    $(".skip-link").on("click", function (e) {
      e.preventDefault();
      var main = document.getElementById("main-content");
      if (!main) return;
      window.scrollTo(0, 0);
      main.focus(); // tabindex="-1" makes this focusable
    });

    /* --- Smooth scroll for in-page anchors (skip link excluded) --------- */
    $('a[href^="#"]').not(".skip-link").on("click", function (e) {
      var href = $(this).attr("href");
      if (href === "#" || href.length < 2) return;
      var $target = $(href);
      if (!$target.length) return;
      e.preventDefault();
      var top = $target.offset().top - 8;
      if (prefersReduced) window.scrollTo(0, top);
      else $("html, body").animate({ scrollTop: top }, 750, "swing");
    });

    /* --- Pricing toggle ------------------------------------------------- */
    var $amount = $("#price-amount");
    var $note = $("#price-note");
    $(".price-toggle button").on("click", function () {
      var $btn = $(this);
      if ($btn.hasClass("active")) return;
      $(".price-toggle button").removeClass("active").attr("aria-pressed", "false");
      $btn.addClass("active").attr("aria-pressed", "true");
      if ($btn.data("plan") === "year") {
        $amount.text("$30");
        $note.text("/year · save two months");
      } else {
        $amount.text("$3");
        $note.text("/month");
      }
    });

    /* --- Footer year ---------------------------------------------------- */
    $("#year").text(new Date().getFullYear());
  });
})(jQuery);
