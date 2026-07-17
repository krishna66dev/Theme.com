/**
 * AURORA THEME — utilities.js
 * Small, dependency-free helper functions shared by the other modules.
 * Keep this file framework-agnostic — no GSAP/Lenis/Swiper references here.
 */

const AuroraUtils = (() => {
  /** Debounce: run fn only after `wait` ms of silence since the last call. */
  function debounce(fn, wait = 150) {
    let timeoutId;
    return function debounced(...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  /** Throttle: run fn at most once every `wait` ms. */
  function throttle(fn, wait = 150) {
    let isThrottled = false;
    let pendingArgs = null;
    return function throttled(...args) {
      if (isThrottled) {
        pendingArgs = args;
        return;
      }
      fn.apply(this, args);
      isThrottled = true;
      setTimeout(() => {
        isThrottled = false;
        if (pendingArgs) {
          throttled.apply(this, pendingArgs);
          pendingArgs = null;
        }
      }, wait);
    };
  }

  /** Clamp a number between a min and max. */
  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  /** Linear interpolation, used by mouse-tracking / parallax effects. */
  function lerp(start, end, amount) {
    return start + (end - start) * amount;
  }

  /** Generate a short, DOM-safe unique id (e.g. for form field <-> label). */
  function uid(prefix = "aurora") {
    return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
  }

  /** True if the user has requested reduced motion at the OS level. */
  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /** True if the viewport matches Bootstrap's lg breakpoint or wider. */
  function isDesktopViewport() {
    return window.matchMedia("(min-width: 992px)").matches;
  }

  /** Lock/unlock body scroll (used by mobile menu, modals, search popup). */
  function lockBodyScroll(shouldLock) {
    document.body.classList.toggle("no-scroll", shouldLock);
  }

  /** Format a number with locale-aware thousands separators. */
  function formatNumber(value, locale = "en-US") {
    return new Intl.NumberFormat(locale).format(value);
  }

  /** Attach a Material-style ripple to an element on pointer down.
   *  Requires the element to have class "ripple-surface" (see animations.css). */
  function initRipple(selector = ".ripple-surface") {
    document.querySelectorAll(selector).forEach((el) => {
      el.addEventListener("pointerdown", (event) => {
        if (prefersReducedMotion()) return;

        const rect = el.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement("span");

        ripple.className = "ripple";
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${event.clientY - rect.top - size / 2}px`;

        el.appendChild(ripple);
        ripple.addEventListener("animationend", () => ripple.remove());
      });
    });
  }

  /** Copy text to the clipboard, resolving true/false for success. */
  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      return false;
    }
  }

  return {
    debounce,
    throttle,
    clamp,
    lerp,
    uid,
    prefersReducedMotion,
    isDesktopViewport,
    lockBodyScroll,
    formatNumber,
    initRipple,
    copyToClipboard,
  };
})();
