/**
 * AURORA THEME — components.js
 * Interaction logic for components whose behavior isn't already covered by
 * Bootstrap's bundled JS (Modal/Offcanvas/Dropdown/Collapse/Tab need no
 * code here — they work from data-bs-* attributes alone). This module
 * covers: lightbox gallery, video popup, pricing toggle, circular progress
 * fill animation, cookie consent banner, and Bootstrap tooltip/popover init.
 *
 * Not listed in the original folder plan, but added because several
 * components explicitly require "JavaScript (if required)" and there is no
 * single existing file whose job this is — kept separate from app.js so
 * app.js stays a pure orchestrator.
 */

const AuroraComponents = (() => {
  /** ---------------------------------------------------------------------
   * Bootstrap Tooltip / Popover — must be manually instantiated per element.
   * ------------------------------------------------------------------- */
  function initTooltipsAndPopovers() {
    if (typeof bootstrap === "undefined") return;

    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => {
      new bootstrap.Tooltip(el);
    });
    document.querySelectorAll('[data-bs-toggle="popover"]').forEach((el) => {
      new bootstrap.Popover(el);
    });
  }

  /** ---------------------------------------------------------------------
   * Lightbox gallery
   * Markup contract:
   *   <div class="gallery-t" data-lightbox-group="project-1">
   *     <a class="gallery-t__item" href="/full-image.jpg" data-caption="...">
   *       <img src="/thumb.jpg" alt="...">
   *     </a>
   *   </div>
   *   <div class="lightbox-t" id="lightbox">
   *     <button class="lightbox-t__close" aria-label="Close">...</button>
   *     <button class="lightbox-t__prev" aria-label="Previous image">...</button>
   *     <figure class="lightbox-t__figure"><img alt=""><figcaption></figcaption></figure>
   *     <button class="lightbox-t__next" aria-label="Next image">...</button>
   *   </div>
   * ------------------------------------------------------------------- */
  function initLightbox() {
    const lightbox = document.getElementById("lightbox");
    if (!lightbox) return;

    const img = lightbox.querySelector(".lightbox-t__figure img");
    const caption = lightbox.querySelector(".lightbox-t__figure figcaption");
    const closeBtn = lightbox.querySelector(".lightbox-t__close");
    const prevBtn = lightbox.querySelector(".lightbox-t__prev");
    const nextBtn = lightbox.querySelector(".lightbox-t__next");

    let currentGroup = [];
    let currentIndex = 0;
    let lastFocusedEl = null;

    function renderCurrent() {
      const trigger = currentGroup[currentIndex];
      if (!trigger) return;
      img.src = trigger.getAttribute("href");
      img.alt = trigger.getAttribute("data-caption") || "";
      caption.textContent = trigger.getAttribute("data-caption") || "";
    }

    function open(group, index, triggerEl) {
      currentGroup = group;
      currentIndex = index;
      lastFocusedEl = triggerEl;
      renderCurrent();
      lightbox.classList.add("is-open");
      AuroraUtils.lockBodyScroll(true);
      closeBtn.focus();

      const hasMultiple = currentGroup.length > 1;
      prevBtn.style.display = hasMultiple ? "" : "none";
      nextBtn.style.display = hasMultiple ? "" : "none";
    }

    function close() {
      lightbox.classList.remove("is-open");
      AuroraUtils.lockBodyScroll(false);
      img.src = "";
      if (lastFocusedEl) lastFocusedEl.focus();
    }

    function step(direction) {
      currentIndex = (currentIndex + direction + currentGroup.length) % currentGroup.length;
      renderCurrent();
    }

    document.querySelectorAll(".gallery-t__item").forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        const groupName = trigger.closest("[data-lightbox-group]")?.getAttribute("data-lightbox-group") || "default";
        const group = Array.from(
          document.querySelectorAll(
            `[data-lightbox-group="${groupName}"] .gallery-t__item, ${groupName === "default" ? ".gallery-t__item" : ""}`
          )
        );
        open(group, group.indexOf(trigger), trigger);
      });
    });

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", () => step(-1));
    nextBtn.addEventListener("click", () => step(1));
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) close();
    });
    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    });
  }

  /** ---------------------------------------------------------------------
   * Video popup
   * Markup contract:
   *   <button class="video-trigger-t" data-video-src="https://www.youtube.com/embed/VIDEO_ID"
   *           data-bs-toggle="modal" data-bs-target="#videoModal">...
   *   <div class="modal video-modal-t" id="videoModal">
   *     <div class="modal-dialog modal-lg"><div class="modal-content">
   *       <button class="btn-close" data-bs-dismiss="modal"></button>
   *       <div class="modal-body"><iframe allow="autoplay; encrypted-media" allowfullscreen></iframe></div>
   *     </div></div>
   *   </div>
   * Swaps the src on show (to autoplay) and clears it on hide (to stop
   * playback instead of continuing muted in the background).
   * ------------------------------------------------------------------- */
  function initVideoPopup() {
    document.querySelectorAll(".video-modal-t").forEach((modalEl) => {
      const iframe = modalEl.querySelector("iframe");
      if (!iframe) return;

      modalEl.addEventListener("show.bs.modal", (event) => {
        const trigger = event.relatedTarget;
        const src = trigger?.getAttribute("data-video-src");
        if (src) {
          const separator = src.includes("?") ? "&" : "?";
          iframe.src = `${src}${separator}autoplay=1`;
        }
      });

      modalEl.addEventListener("hide.bs.modal", () => {
        iframe.src = "";
      });
    });
  }

  /** ---------------------------------------------------------------------
   * Pricing toggle (monthly / yearly)
   * Markup contract:
   *   <div class="pricing-toggle-t" data-billing="monthly">
   *     <span class="pricing-toggle-t__label is-active" data-billing-option="monthly">Monthly</span>
   *     <label class="switch-t"><input type="checkbox" data-billing-switch>
   *       <span class="switch-t__track"></span></label>
   *     <span class="pricing-toggle-t__label" data-billing-option="yearly">Yearly</span>
   *   </div>
   * The wrapper's data-billing attribute drives [data-price-monthly] /
   * [data-price-yearly] visibility (see components.css section 18).
   * ------------------------------------------------------------------- */
  function initPricingToggle() {
    document.querySelectorAll(".pricing-toggle-t").forEach((wrapper) => {
      const switchInput = wrapper.querySelector("[data-billing-switch]");
      const labels = wrapper.querySelectorAll("[data-billing-option]");

      function setBilling(value) {
        wrapper.setAttribute("data-billing", value);
        labels.forEach((label) => {
          label.classList.toggle("is-active", label.getAttribute("data-billing-option") === value);
        });
      }

      if (switchInput) {
        switchInput.addEventListener("change", () => {
          setBilling(switchInput.checked ? "yearly" : "monthly");
        });
      }

      labels.forEach((label) => {
        label.addEventListener("click", () => {
          const value = label.getAttribute("data-billing-option");
          if (switchInput) switchInput.checked = value === "yearly";
          setBilling(value);
        });
      });
    });
  }

  /** ---------------------------------------------------------------------
   * Circular progress: animates the --value custom property from 0 to the
   * target once the element scrolls into view (falls back to instant set
   * if GSAP/ScrollTrigger isn't available or motion is reduced).
   * Markup: <div class="progress-circle" data-progress="72">
   * ------------------------------------------------------------------- */
  function initCircularProgress() {
    const circles = document.querySelectorAll(".progress-circle[data-progress]");
    if (!circles.length) return;

    const setInstantly = (el) => {
      el.style.setProperty("--value", el.getAttribute("data-progress"));
    };

    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined" || AuroraUtils.prefersReducedMotion()) {
      circles.forEach(setInstantly);
      return;
    }

    circles.forEach((el) => {
      const target = parseFloat(el.getAttribute("data-progress"));
      const counter = { value: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () =>
          gsap.to(counter, {
            value: target,
            duration: 1.4,
            ease: "power2.out",
            onUpdate: () => el.style.setProperty("--value", counter.value),
          }),
      });
    });
  }

  /** ---------------------------------------------------------------------
   * Cookie consent banner — shows once per browser until accepted/declined.
   * Markup: <div class="cookie-banner-t" id="cookieBanner">
   *           <button data-cookie-accept>Accept</button>
   *           <button data-cookie-decline>Decline</button></div>
   * ------------------------------------------------------------------- */
  function initCookieBanner() {
    const banner = document.getElementById("cookieBanner");
    if (!banner) return;

    const STORAGE_KEY = "aurora-cookie-consent";
    let hasConsent = true;
    try {
      hasConsent = Boolean(localStorage.getItem(STORAGE_KEY));
    } catch (err) {
      hasConsent = true; // if storage is blocked, don't nag every load
    }

    if (!hasConsent) {
      window.setTimeout(() => banner.classList.add("is-visible"), 800);
    }

    function dismiss(value) {
      try {
        localStorage.setItem(STORAGE_KEY, value);
      } catch (err) {
        /* no-op */
      }
      banner.classList.remove("is-visible");
    }

    banner.querySelector("[data-cookie-accept]")?.addEventListener("click", () => dismiss("accepted"));
    banner.querySelector("[data-cookie-decline]")?.addEventListener("click", () => dismiss("declined"));
  }

  /** ---------------------------------------------------------------------
   * Generic Swiper instantiation.
   * Markup contract: any element with `data-swiper='{"loop":true,...}'`
   * gets `new Swiper(el, {...AURORA_SWIPER_DEFAULTS, ...parsedOptions})`.
   * Keeps every slider (logo strip, client carousel, testimonials, gallery)
   * declarative in HTML instead of needing a bespoke init call per page.
   * ------------------------------------------------------------------- */
  function initSwipers() {
    if (typeof Swiper === "undefined") return;

    document.querySelectorAll("[data-swiper]").forEach((el) => {
      let options = {};
      try {
        options = JSON.parse(el.getAttribute("data-swiper") || "{}");
      } catch (err) {
        options = {};
      }
      new Swiper(el, { ...(window.AURORA_SWIPER_DEFAULTS || {}), ...options });
    });
  }

  /** ---------------------------------------------------------------------
   * Filterable gallery / portfolio grid.
   * Markup contract:
   *   <div class="tabs-t tabs-t--pills gallery-section__filters">
   *     <button class="nav-link active" data-filter="all">All</button>
   *     <button class="nav-link" data-filter="branding">Branding</button>
   *   </div>
   *   <div class="gallery-t" data-filterable>
   *     <a class="gallery-t__item" data-category="branding">...</a>
   *   </div>
   * ------------------------------------------------------------------- */
  function initGalleryFilter() {
    document.querySelectorAll("[data-filterable]").forEach((grid) => {
      const filterBar = grid.previousElementSibling?.matches(".gallery-section__filters")
        ? grid.previousElementSibling
        : document.querySelector(`[data-filter-target="#${grid.id}"]`);
      if (!filterBar) return;

      const buttons = filterBar.querySelectorAll("[data-filter]");
      const items = grid.querySelectorAll(".gallery-t__item");

      buttons.forEach((button) => {
        button.addEventListener("click", () => {
          buttons.forEach((b) => b.classList.remove("active"));
          button.classList.add("active");

          const filter = button.getAttribute("data-filter");
          items.forEach((item) => {
            const matches = filter === "all" || item.getAttribute("data-category") === filter;
            item.style.display = matches ? "" : "none";
          });

          if (typeof gsap !== "undefined") {
            gsap.from(Array.from(items).filter((i) => i.style.display !== "none"), {
              opacity: 0,
              y: 12,
              duration: 0.4,
              stagger: 0.04,
              ease: "power2.out",
            });
          }
        });
      });
    });
  }

  function init() {
    initTooltipsAndPopovers();
    initLightbox();
    initVideoPopup();
    initPricingToggle();
    initCircularProgress();
    initCookieBanner();
    initSwipers();
    initGalleryFilter();
  }

  return { init };
})();