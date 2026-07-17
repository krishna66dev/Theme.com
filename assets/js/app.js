/**
 * AURORA THEME — app.js
 * Single entry point, loaded last (defer) after every library CDN script
 * and every other assets/js/*.js module. Responsible for:
 *   1. Bootstrapping third-party libraries (Lenis, GSAP/ScrollTrigger, Swiper)
 *   2. Calling each module's init() in a safe, predictable order
 *   3. Exposing a couple of small page-lifecycle hooks other scripts can use
 *
 * Load order (see html-boilerplate.html):
 *   bootstrap.bundle.min.js → gsap.min.js → ScrollTrigger.min.js →
 *   lenis.min.js → swiper-bundle.min.js →
 *   utilities.js → theme.js → animations.js → forms.js → components.js →
 *   navigation.js → app.js
 */

(function () {
  "use strict";

  let lenisInstance = null;

  /** Initialize Lenis smooth scroll and sync it with GSAP's ticker so
   *  ScrollTrigger-driven animations stay perfectly in step with scroll.
   *  The returned instance is also exposed as window.auroraLenis so other
   *  modules (e.g. navigation.js's back-to-top button) can call
   *  .scrollTo() without app.js needing to know about them. */
  function initLenis() {
    if (typeof Lenis === "undefined" || AuroraUtils.prefersReducedMotion()) {
      return null;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
    });

    document.documentElement.classList.add("lenis");

    if (typeof gsap !== "undefined") {
      lenis.on("scroll", ScrollTrigger && ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    return lenis;
  }

  /** Global default configuration for every Swiper instance on the page.
   *  Individual sliders (logo slider, testimonials, gallery — later
   *  iterations) instantiate their own `new Swiper(el, {...SWIPER_DEFAULTS, ...overrides})`. */
  window.AURORA_SWIPER_DEFAULTS = {
    speed: 600,
    grabCursor: true,
    watchOverflow: true,
    a11y: { enabled: true },
    keyboard: { enabled: true },
  };

  /** Re-run layout-sensitive calculations after fonts/images settle, so
   *  ScrollTrigger start/end positions and Lenis scroll height stay accurate. */
  function refreshOnLoad() {
    window.addEventListener("load", () => {
      AuroraAnimations.refresh();
      if (lenisInstance) lenisInstance.resize();
    });

    window.addEventListener(
      "resize",
      AuroraUtils.debounce(() => {
        AuroraAnimations.refresh();
        if (lenisInstance) lenisInstance.resize();
      }, 200)
    );
  }

  /** Fill any #footerYear element with the current year, so the copyright
   *  line never goes stale across page templates. */
  function stampFooterYear() {
    const el = document.getElementById("footerYear");
    if (el) el.textContent = new Date().getFullYear();
  }

  function init() {
    document.documentElement.classList.remove("no-js");
    stampFooterYear();

    // Order matters: theme must resolve before anything paints/animates,
    // utilities/animation engines next, then feature modules.
    AuroraTheme.init();
    lenisInstance = initLenis();
    window.auroraLenis = lenisInstance;

    if (typeof gsap !== "undefined") {
      AuroraAnimations.init();
    }

    AuroraUtils.initRipple();
    AuroraForms.init();
    AuroraComponents.init();
    AuroraNavigation.init();

    refreshOnLoad();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();