/**
 * AURORA THEME — animations.js
 * Registers GSAP + ScrollTrigger and exposes a small, declarative reveal
 * system driven by HTML attributes, so future sections (Iterations 4-8)
 * get scroll animation for free just by adding data-animate to markup —
 * no per-section JS required.
 *
 * Supported markup:
 *   <div data-animate="fade-up">              ...
 *   <div data-animate="fade-up" data-animate-delay="0.15">
 *   <div data-animate="stagger" data-animate-target=".card">
 *
 * data-animate values: fade-up | fade-in | scale-in | slide-left | slide-right | stagger
 */

const AuroraAnimations = (() => {
  let gsapReady = false;

  function registerPlugins() {
    if (typeof gsap === "undefined") return false;
    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }
    gsapReady = true;
    return true;
  }

  const PRESETS = {
    "fade-up": { from: { opacity: 0, y: 32 }, to: { opacity: 1, y: 0 } },
    "fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
    "scale-in": { from: { opacity: 0, scale: 0.9 }, to: { opacity: 1, scale: 1 } },
    "slide-left": { from: { opacity: 0, x: 48 }, to: { opacity: 1, x: 0 } },
    "slide-right": { from: { opacity: 0, x: -48 }, to: { opacity: 1, x: 0 } },
  };

  function initReveals() {
    if (!gsapReady || AuroraUtils.prefersReducedMotion()) return;

    document.querySelectorAll("[data-animate]").forEach((el) => {
      const preset = el.getAttribute("data-animate");
      const delay = parseFloat(el.getAttribute("data-animate-delay") || "0");

      if (preset === "stagger") {
        const targetSelector = el.getAttribute("data-animate-target") || ":scope > *";
        const children = el.querySelectorAll(targetSelector);
        gsap.set(children, { opacity: 0, y: 24 });
        ScrollTrigger.create({
          trigger: el,
          start: "top 82%",
          once: true,
          onEnter: () =>
            gsap.to(children, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: "power3.out",
              stagger: 0.1,
              delay,
            }),
        });
        return;
      }

      const config = PRESETS[preset];
      if (!config) return;

      gsap.set(el, config.from);
      ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () =>
          gsap.to(el, {
            ...config.to,
            duration: 0.7,
            delay,
            ease: "power3.out",
          }),
      });
    });
  }

  /** Simple counter animation for stat blocks: <span data-counter="2500">. */
  function initCounters() {
    if (!gsapReady) return;

    document.querySelectorAll("[data-counter]").forEach((el) => {
      const target = parseFloat(el.getAttribute("data-counter"));
      const suffix = el.getAttribute("data-counter-suffix") || "";
      const decimals = parseInt(el.getAttribute("data-counter-decimals") || "0", 10);
      const counter = { value: 0 };

      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () =>
          gsap.to(counter, {
            value: target,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = counter.value.toFixed(decimals) + suffix;
            },
          }),
      });
    });
  }

  /** Subtle mouse-tracking parallax for hero/floating elements. */
  function initMouseParallax() {
    if (!gsapReady || AuroraUtils.prefersReducedMotion() || !AuroraUtils.isDesktopViewport()) {
      return;
    }

    document.querySelectorAll("[data-parallax-strength]").forEach((el) => {
      const strength = parseFloat(el.getAttribute("data-parallax-strength")) || 20;
      const container = el.closest("[data-parallax-container]") || el.parentElement;

      container.addEventListener("mousemove", (event) => {
        const rect = container.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;

        gsap.to(el, {
          x: relX * strength,
          y: relY * strength,
          duration: 0.6,
          ease: "power2.out",
        });
      });
    });
  }

  function refresh() {
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  }

  function init() {
    if (!registerPlugins()) return;
    initReveals();
    initCounters();
    initMouseParallax();
  }

  return { init, refresh };
})();
