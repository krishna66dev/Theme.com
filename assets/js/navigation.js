/**
 * AURORA THEME — navigation.js
 * Header behavior: sticky/shrink-on-scroll, desktop dropdown + mega menu
 * (hover for pointer, click/keyboard for touch & a11y), search popup,
 * scroll-progress indicator, and back-to-top. All driven by data attributes
 * / classes defined in components.css sections 25-30.
 */

const AuroraNavigation = (() => {
  /** ---------------------------------------------------------------------
   * Sticky header: adds .is-scrolled past a small threshold so transparent
   * headers (hero pages) pick up a solid background, and all headers get
   * the "shrink" height + shadow treatment.
   * ------------------------------------------------------------------- */
  function initStickyHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;

    const THRESHOLD = 60;

    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > THRESHOLD);
    }

    update();
    window.addEventListener("scroll", AuroraUtils.throttle(update, 100), { passive: true });
  }

  /** ---------------------------------------------------------------------
   * Desktop dropdown / mega menu.
   * Markup contract:
   *   <li class="site-nav__item">
   *     <button class="site-nav__link" aria-expanded="false" aria-haspopup="true">
   *       Services <svg class="site-nav__chevron">...</svg>
   *     </button>
   *     <div class="site-nav__dropdown"> or <div class="mega-menu"> ... </div>
   *   </li>
   * Opens on hover for mouse users (with a small close delay so moving the
   * cursor from the trigger to the panel doesn't close it), and on click for
   * touch/keyboard users. Escape and outside-click always close.
   * ------------------------------------------------------------------- */
  function initDropdowns() {
    const items = document.querySelectorAll(".site-nav__item");
    if (!items.length) return;

    let closeTimer = null;

    function closeAll(except) {
      items.forEach((item) => {
        if (item === except) return;
        item.classList.remove("is-open");
        item.querySelector(".site-nav__link")?.setAttribute("aria-expanded", "false");
      });
    }

    items.forEach((item) => {
      const trigger = item.querySelector(".site-nav__link");
      const panel = item.querySelector(".site-nav__dropdown, .mega-menu");
      if (!trigger || !panel) return; // plain link, no submenu

      function open() {
        clearTimeout(closeTimer);
        closeAll(item);
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }

      function scheduleClose() {
        closeTimer = window.setTimeout(() => {
          item.classList.remove("is-open");
          trigger.setAttribute("aria-expanded", "false");
        }, 200);
      }

      // Pointer (hover) behavior — desktop only, matches CSS hover affordance.
      item.addEventListener("mouseenter", () => {
        if (AuroraUtils.isDesktopViewport()) open();
      });
      item.addEventListener("mouseleave", () => {
        if (AuroraUtils.isDesktopViewport()) scheduleClose();
      });

      // Click/keyboard behavior — works regardless of viewport, so touch
      // devices and keyboard users can always open/close explicitly.
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        const isOpen = item.classList.contains("is-open");
        isOpen ? scheduleClose() : open();
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeAll(null);
    });

    document.addEventListener("click", (event) => {
      const clickedInsideNav = event.target.closest(".site-nav__item");
      if (!clickedInsideNav) closeAll(null);
    });
  }

  /** ---------------------------------------------------------------------
   * Search popup.
   * Markup contract:
   *   <button data-search-open aria-label="Open search">...</button>
   *   <div class="search-popup" id="searchPopup">
   *     <button class="search-popup__close" data-search-close>...</button>
   *     <div class="search-popup__panel">
   *       <div class="search-popup__field"><input type="search" ...></div>
   *     </div>
   *   </div>
   * ------------------------------------------------------------------- */
  function initSearchPopup() {
    const popup = document.getElementById("searchPopup");
    if (!popup) return;

    const input = popup.querySelector("input");
    let lastFocusedEl = null;

    function open() {
      lastFocusedEl = document.activeElement;
      popup.classList.add("is-open");
      AuroraUtils.lockBodyScroll(true);
      window.setTimeout(() => input?.focus(), 260); // wait for the open transition
    }

    function close() {
      popup.classList.remove("is-open");
      AuroraUtils.lockBodyScroll(false);
      if (input) input.value = "";
      if (lastFocusedEl) lastFocusedEl.focus();
    }

    document.querySelectorAll("[data-search-open]").forEach((btn) => {
      btn.addEventListener("click", open);
    });
    popup.querySelectorAll("[data-search-close]").forEach((btn) => {
      btn.addEventListener("click", close);
    });
    popup.addEventListener("click", (event) => {
      if (event.target === popup) close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && popup.classList.contains("is-open")) close();
      // Quick-open shortcut: Cmd/Ctrl+K, a common and expected convention.
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        popup.classList.contains("is-open") ? close() : open();
      }
    });
  }

  /** ---------------------------------------------------------------------
   * Scroll progress bar.
   * Markup: <div class="scroll-progress" id="scrollProgress"></div>
   * ------------------------------------------------------------------- */
  function initScrollProgress() {
    const bar = document.getElementById("scrollProgress");
    if (!bar) return;

    function update() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = `${AuroraUtils.clamp(percent, 0, 100)}%`;
    }

    update();
    window.addEventListener("scroll", AuroraUtils.throttle(update, 50), { passive: true });
    window.addEventListener("resize", AuroraUtils.debounce(update, 150));
  }

  /** ---------------------------------------------------------------------
   * Back to top.
   * Markup: <button class="back-to-top" id="backToTop" aria-label="Back to top">...</button>
   * Uses the shared Lenis instance (exposed as window.auroraLenis by
   * app.js) for a smooth scroll that stays consistent with page-scroll
   * feel; falls back to native smooth scrolling if Lenis isn't active.
   * ------------------------------------------------------------------- */
  function initBackToTop() {
    const button = document.getElementById("backToTop");
    if (!button) return;

    const THRESHOLD = 480;

    function update() {
      button.classList.toggle("is-visible", window.scrollY > THRESHOLD);
    }

    update();
    window.addEventListener("scroll", AuroraUtils.throttle(update, 150), { passive: true });

    button.addEventListener("click", () => {
      if (window.auroraLenis) {
        window.auroraLenis.scrollTo(0, { duration: 1.2 });
      } else {
        window.scrollTo({ top: 0, behavior: AuroraUtils.prefersReducedMotion() ? "auto" : "smooth" });
      }
    });
  }

  function init() {
    initStickyHeader();
    initDropdowns();
    initSearchPopup();
    initScrollProgress();
    initBackToTop();
  }

  return { init };
})();