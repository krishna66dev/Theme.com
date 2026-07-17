# Aurora — Premium Multi-Purpose Website Theme

**Status:** Iteration 11 — Remaining Pages &amp; Broken-Link Sweep ✅ (project complete)

A production-grade, ThemeForest-quality theme foundation for corporate,
SaaS, startup, agency, IT, consulting, finance, healthcare, and education
sites. Built with semantic HTML5, Bootstrap 5.3.7 (grid & JS behaviors
only), 100%-custom CSS, GSAP + ScrollTrigger, Lenis, Swiper, Lucide, and
Bootstrap Icons.

## Iteration 11 — remaining pages &amp; broken-link sweep

After declaring the theme complete at Iteration 10, I scripted a sweep for
internal links pointing at pages that didn't exist yet — a check the
numbered iteration plan never explicitly covered — and found four:
`privacy-policy.html`, `terms-conditions.html`, `cookie-policy.html`
(linked from the footer on every page since Iteration 3), and
`portfolio.html` (linked from the header nav since Iteration 3). Built
those, plus `disclaimer.html` and `portfolio-details.html` to complete the
Legal and Portfolio page groups from the original brief, and
`blank-page.html` — the literal Header + Breadcrumb + empty Container +
Footer starter template the brief calls for, meant to be copied for future
pages.

One real fix along the way: the portfolio grid initially reused
`.gallery-t__item`, which is also the exact class `components.js`'s
lightbox listener binds to — clicking a project would have opened the
lightbox instead of navigating to `portfolio-details.html`. Added a
`.portfolio-card` alias in `components.css` (identical visuals, no
lightbox binding) instead.

Re-ran the sitemap/robots/BreadcrumbList/lazy-loading passes from
Iteration 10 across the new pages (all idempotent — zero unintended
changes to already-processed pages). **Final link sweep: zero broken
internal links across all 49 pages.**

## Iteration 10 — audit report

This section reports what was actually checked and changed, not just claimed.

### Accessibility

- Scripted audit across all 42 pages for: missing `<img alt>`, missing/duplicate `<h1>`,
  missing `lang` attribute, icon-only buttons without `aria-label`, and form inputs without
  an associated `<label>`. **Result: zero issues found** — every image has alt text (or is
  purely decorative inside an icon font), every page has exactly one `<h1>`, every icon-only
  `.btn-icon` has an `aria-label`, every input either has a `<label for>` or is wrapped in an
  implicit label (`.checkbox-t`, `.radio-t`, `.switch-t`).
- **Computed real WCAG contrast ratios** (relative-luminance formula, not eyeballed) for every
  semantic color pair used as text, in both themes. Found and fixed three genuine AA failures:
  - Light-theme muted text (`--aurora-ink-400`) on `--color-surface-alt` measured **4.47:1**
    (fails the 4.5:1 text threshold). Darkened the token from `#6B7280` → `#656B78`
    (4.94:1 on surface-alt, 5.35:1 on white) — a change small enough to be visually
    imperceptible.
  - Success/danger/warning colors used directly as **text** (badges, alerts, form errors)
    measured as low as **2.03–3.91:1** on white — fine as icons/borders, not as body text.
    Added theme-aware `--color-success-text` / `--color-danger-text` / `--color-warning-text`
    tokens: darkened in the light theme (5.2–5.4:1), left at the base value in the dark theme
    (already 5.9–10.4:1, since those tokens were chosen for dark surfaces from the start).
  - A pre-existing `badge-t--soft-warning` override used a 70%-color mix that only reached
    4.01:1 (still failing); unified it with the new 65%-mix token (4.58:1).
- Skip-link, `:focus-visible` rings, and `prefers-reduced-motion` collapse were already in
  place since Iteration 1 and re-verified here.

### SEO

- `sitemap.xml` (32 indexable URLs, validated as well-formed XML) and `robots.txt` generated;
  auth/error/pre-launch pages (`login`, `register`, `forgot-password`, `reset-password`,
  `thank-you`, `success`, `404`, `500`, `maintenance`, `coming-soon`) now carry
  `<meta name="robots" content="noindex, nofollow">` and are disallowed in `robots.txt` —
  they're real, useful pages but shouldn't rank in search.
- Auto-generated **BreadcrumbList JSON-LD** from each page's existing `.breadcrumb-t` markup —
  24 pages qualified (every inner page with a breadcrumb); validated as parseable JSON on all
  of them.
- Added **Organization JSON-LD** to `index.html`.
- Canonical tags, Open Graph, and Twitter Card meta were already correct per-page since
  Iteration 6; unique `<title>` and meta description confirmed on all 42 pages.
- Created the previously-referenced-but-missing `site.webmanifest` and `assets/images/favicon.svg`
  (brand monogram in the Aurora gradient). See the Deployment Guide below for the one manual
  step still required (PNG favicon exports).

### Performance

- Added `loading="lazy" decoding="async"` to every below-the-fold `<img>` across all 42 pages
  (80 images), and `loading="eager" decoding="async" fetchpriority="high"` to each page's
  first image — the LCP candidate — instead of lazy-loading it (98 images processed via
  script, re-verified for intact HTML afterward).
- Google Fonts already loaded with `&display=swap` + `preconnect`; vendor and theme scripts
  already `defer`red; Lenis/GSAP/Swiper already loaded from CDN rather than bundled.
- Layout-shift sources were already minimized structurally: media sits in aspect-ratio-locked
  containers (`.hero__media`, `.blog-card__media`, `.browser-frame`, `.gallery-t__item`, etc.)
  rather than unconstrained `<img>` tags.

### Code cleanup

- Found and merged a redundant `.progress-circle { position: relative; }` declared as a
  second, separate rule instead of inside the original block, and removed a dead
  `.progress-circle::before` pseudo-element that had no dimensions and no visible effect.
- Confirmed zero hardcoded hex values bypass the token system after the contrast fixes above
  (`grep` for the old raw hex found nothing outside `variables.css` itself).

### Responsive &amp; cross-browser

- 27 media queries across the CSS system covering Bootstrap's `sm`/`md`/`lg`/`xl` breakpoints
  (576/768/992/1200px), plus `prefers-reduced-motion` and `prefers-color-scheme`.
- Swapped an initial `:has()`-based selector (used for standalone-page layout) for a plain
  body class during Iteration 9, specifically for broader browser support.
- `color-mix()`, `clamp()`, and `aspect-ratio` are used throughout and require reasonably
  current browsers (all have been baseline-supported since 2023); noted below for anyone
  needing to support older browsers.

## Customization guide

- **Change the color palette:** edit the raw palette in `assets/css/variables.css` section 1
  (`--aurora-violet-*`, `--aurora-teal-*`, `--aurora-ink-*`). Everything else — buttons, the
  gradient, dark mode — derives from these automatically. Never edit a hex value anywhere
  else in the codebase; if you find one outside `variables.css`, that's a bug.
- **Change fonts:** swap the Google Fonts `<link>` in `html-boilerplate.html`'s `<head>` (and
  in every already-built page, since this is a static theme with no shared include) and update
  `--font-display` / `--font-body` / `--font-mono` in `variables.css`.
- **Add a new page:** copy `html-boilerplate.html`, replace the `{{PAGE_TITLE}}` /
  `{{PAGE_DESCRIPTION}}` / `{{PAGE_URL}}` / `{{OG_IMAGE_URL}}` placeholders, and build the
  `<main>` content from the sections in `sections.css` and components in `components.css`.
  Use `login.html` or `404.html` as a starting point instead if the new page shouldn't have
  the full header/footer (see `build_standalone_page`'s pattern — auth screens, error states).
- **Add a new component:** add it to `components.css` following the existing section
  numbering, using only semantic tokens (`var(--color-*)`, `var(--space-*)`, etc.), and wire
  any needed interaction into `components.js`.
- **Disable an animation globally:** every motion value derives from `--duration-*` tokens in
  `variables.css`; the `prefers-reduced-motion` block already zeroes them for users who ask
  for that, so no per-component changes are usually needed.

## Deployment guide

1. **Generate real favicon binaries.** `assets/images/favicon.svg` is included and used
   directly by modern browsers, but `favicon-32x32.png` and `apple-touch-icon.png` (referenced
   in every page's `<head>` and in `site.webmanifest`) are not included — generate them from
   the SVG using any favicon generator (e.g. realfavicongenerator.net) before going live.
2. **Update `https://example.com`.** Every canonical URL, Open Graph URL, and the URLs inside
   `sitemap.xml` currently use `https://example.com` as a placeholder domain. Find-and-replace
   it with your real domain across all `.html` files and `sitemap.xml`.
3. **Wire up real form submission.** Every `<form data-validate>` has working client-side
   validation (`forms.js`) but no backend — point each form's action at your endpoint (or a
   service like Formspree) and handle the `submit` event after `AuroraForms.validate()` passes.
4. **Replace placeholder content.** Unsplash/`dummyimage.com` images, fictional client/testimonial
   names, and the `example.com` email addresses throughout are placeholders — swap for real
   assets and copy before launch.
5. **Serve over HTTPS with the relative asset paths as-is.** Every internal link and asset
   reference in this theme is relative (`assets/css/style.css`, `about.html`, etc.), so the
   whole `aurora-theme/` folder can be deployed to a domain root or a subfolder without editing
   any paths.
6. **Point your web server's 404/500 error handling** at `404.html` / `500.html` so users who
   hit a broken link see the themed error page instead of a server default.
7. **Submit `sitemap.xml`** to Google Search Console / Bing Webmaster Tools after the domain
   swap in step 2.

## Design identity: "Aurora"

- **Palette:** deep violet `#4C3AE3` primary, aurora teal `#17D7C4` accent,
  near-black ink `#0B0D12` / off-white `#FAFAFC` neutrals. The violet→teal
  gradient sweep is the signature motif — used sparingly on CTAs, focus
  rings, and section dividers, never as a full-page wash.
- **Type:** Bricolage Grotesque (display/headings, used with restraint) +
  Inter (body/UI) + JetBrains Mono (data/code/timestamps).
- **Shape language:** soft radii (10–36px), tinted low-opacity shadows
  (never pure black), subtle glassmorphism on floating surfaces only.

## Folder structure

```
aurora-theme/
├── sitemap.xml                 ← 32 indexable URLs
├── robots.txt                  ← disallows auth/error/state pages, points to sitemap
├── site.webmanifest
├── index.html                  ← Home — Corporate
├── index-saas.html             ← Home — SaaS
├── index-startup.html          ← Home — Startup
├── index-agency.html           ← Home — Agency
├── index-it.html                ← Home — IT Company
├── index-ai.html                 ← Home — AI Product
├── index-marketing.html        ← Home — Marketing
├── index-consulting.html       ← Home — Consulting
├── about.html · team.html · team-details.html
├── careers.html · career-details.html
├── testimonials.html · partners.html · clients.html
├── services.html · service-details.html
├── industries.html · solutions.html · case-studies.html
├── blog.html · blog-list.html · blog-details.html
├── categories.html · authors.html
├── pricing.html · faq.html · contact.html
├── book-appointment.html · request-quote.html · newsletter.html
├── thank-you.html · success.html
├── login.html · register.html
├── forgot-password.html · reset-password.html
├── coming-soon.html · maintenance.html
├── 404.html · 500.html
├── privacy-policy.html · terms-conditions.html
├── cookie-policy.html · disclaimer.html
├── portfolio.html · portfolio-details.html
├── blank-page.html
├── html-boilerplate.html      ← base <head>/<body> template for every future page
├── README.md
└── assets/
    ├── css/
    │   ├── variables.css      ← design tokens: color, type, spacing, radius, motion, shadow, z-index
    │   ├── reset.css          ← modern CSS reset + a11y primitives (skip-link, sr-only, focus-visible)
    │   ├── bootstrap-custom.css ← remaps Bootstrap's --bs-* vars to our tokens; strips default skins
    │   ├── typography.css     ← type scale, text utility classes, gradient text
    │   ├── layout.css         ← containers, .section primitive, split/stack/grid-auto-fit helpers
    │   ├── utilities.css      ← custom utilities Bootstrap doesn't cover (gap-t-*, ratio-*, glass, reveal)
    │   ├── animations.css     ← keyframes + hover/reveal helper classes
    │   ├── components.css     ← full component library (buttons through footer widgets — see below)
    │   ├── sections.css       ← page-level composed sections: 8 hero variants + 14 content sections (Iterations 4-5)
    │   ├── blog.css           ← blog sidebar widgets, list items, article typography, author box, comments (Iteration 8)
    │   ├── style.css          ← master file; imports everything above in order
    │   └── pages/              ← per-page overrides now in use: team.css, careers.css, case-studies.css
    ├── js/
    │   ├── utilities.js       ← debounce/throttle/clamp/lerp/ripple/etc.
    │   ├── theme.js           ← dark/light toggle, localStorage, system-preference sync
    │   ├── animations.js      ← GSAP/ScrollTrigger reveal engine, driven by data-animate attributes
    │   ├── forms.js           ← generic data-rules validation engine
    │   ├── components.js      ← lightbox, video popup, pricing toggle, circular progress, cookie banner, tooltip/popover init, Swiper init, gallery filter
    │   ├── navigation.js      ← sticky header, dropdown/mega menu, search popup, scroll progress, back-to-top
    │   └── app.js             ← entry point: Lenis + GSAP + Swiper defaults, module init order
    ├── images/, fonts/, icons/, vendors/  ← empty, ready for asset drops
```

## How theming works

Every color/spacing/radius/shadow value used anywhere in the CSS traces
back to `variables.css`. Component and layout files never hard-code a hex
value or a raw pixel spacing — they reference the **semantic** tokens
(`--color-primary`, `--space-5`, `--radius-md`...), not the raw palette
(`--aurora-violet-500`). Flipping `<html data-theme="dark">` re-points every
semantic token in one place. `theme.js` sets that attribute, persists the
choice to `localStorage`, and falls back to the OS `prefers-color-scheme`
when no explicit choice has been made yet.

## How scroll reveal works

Add `data-animate="fade-up"` (or `fade-in`, `scale-in`, `slide-left`,
`slide-right`, `stagger`) to any element in markup — no per-section JS
needed. `animations.js` finds every `[data-animate]` element on load and
wires a GSAP + ScrollTrigger reveal automatically. Counters work the same
way via `data-counter="2500"`.

## Component library (Iteration 2)

Every class below lives in `components.css` (styles) and, where noted,
`components.js` (behavior). All are built from tokens only — no new colors
or spacing were introduced.

- **Buttons:** `.btn-t` + variants `--primary`, `--gradient`, `--secondary`,
  `--outline`, `--ghost`, `--white`, `--link`; sizes `--sm`/`--lg`; `.btn-icon`
  (square icon button), `.fab` (floating action button)
- **Badges:** `.badge-t` + soft/solid/gradient/outline variants
- **Avatars:** `.avatar` (+ sizes, status dot), `.avatar-group`
- **Cards:** `.card-t` base + `.feature-card`, `.service-card`,
  `.pricing-card` (with `--featured` variant), `.blog-card`, `.team-card`,
  `.stat-card`, `.testimonial-card`
- **Navigation atoms:** `.breadcrumb-t`, `.pagination-t`, `.tabs-t`
  (+ `--pills` filter variant)
- **Accordion / FAQ:** `.accordion-t` (wraps Bootstrap's collapse JS)
- **Overlays:** `.modal-t` sizing/skin, `.drawer-t` (Offcanvas dressed as a
  slide-in panel)
- **Dropdowns:** `.dropdown-t__toggle`, `.select-t` (custom-skinned native
  `<select>`)
- **Forms:** `.form-group-t`, `.form-floating-t`, `.checkbox-t`, `.radio-t`,
  `.switch-t`, `.search-bar-t`, `.newsletter-form-t`
- **Timeline:** `.timeline-t` (vertical) / `.timeline-t--horizontal`
- **Gallery & Lightbox:** `.gallery-t` + `.lightbox-t`
  (keyboard-navigable, focus-returning — logic in `components.js`)
- **Video popup:** `.video-trigger-t` + `.video-modal-t`
  (autoplay-on-open, stops on close — logic in `components.js`)
- **Progress:** `.progress-t`, `.progress-circle`
  (scroll-triggered fill — logic in `components.js`)
- **Feedback:** `.alert-t`, `.toast-t` / `.toast-container-t`,
  `.notification-item-t`
- **Tables:** `.table-t` (+ `--striped`, `--hover`), `.table-t-wrapper`
- **Pricing toggle:** `.pricing-toggle-t` (monthly/yearly — logic in
  `components.js`, paired with `[data-price-monthly]`/`[data-price-yearly]`)
- **Sliders:** `.logo-slider-t`, `.client-slider-t` (Swiper wrapper skins)
- **Misc:** `.social-icons-t`, `.empty-state-t`, `.spinner-t`,
  `.cookie-banner-t` (logic in `components.js`), `.footer-widget-t__*` atoms

## Hero section variants (Iteration 4)

Eight hero variants live in `sections.css` (not in the original folder plan
— added for the same reason as `components.js`: heroes are page-level
compositions of multiple atoms, not a single reusable atom, so they earn
their own file rather than growing `components.css` further). All use the
shared `.hero` primitives (`.hero__eyebrow`, `.hero__title`,
`.hero__subtitle`, `.hero__actions`, `.hero__stats`, `.browser-frame`) plus
a modifier class for what's unique to each:

- **`.hero--corporate`** — split layout, photo + floating stat badge, trust
  row, stat strip
- **`.hero--startup`** — dark gradient, centered, inline waitlist form,
  floating metric cards
- **`.hero--agency`** — full-viewport oversized type, scrolling keyword
  marquee, scroll cue
- **`.hero--saas`** — product screenshot in a `.browser-frame` mockup,
  "Watch Demo" video-popup trigger (reuses Iteration 2's video modal)
- **`.hero--it`** — dark, a `.terminal` deploy-log mockup standing in for
  infrastructure visuals
- **`.hero--ai`** — glowing orbs, a `.chat-mockup` conversation UI with a
  typing indicator
- **`.hero--marketing`** — split layout with a lead-capture `.hero__form-card`
  instead of a media panel
- **`.hero--consulting`** — centered editorial type with a pull-quote

Each hero picks up scroll reveals for free via `data-animate` (from
Iteration 1's animation engine) and counters via `data-counter`. Use
`site-header--transparent` on dark heroes (startup/IT/AI) so the header
blends in until scrolled; light heroes should keep `site-header--solid`.

`_hero-sections-preview.html` stacks all 8 with the real header/footer
chrome so every variant, its reveal animations, and the SaaS hero's video
popup can be checked in one scroll.

## Verifying components &amp; chrome

`_component-preview.html` (prefixed with `_` to signal it's not a real
theme page) renders every component from `components.css` in one place —
buttons, cards, pricing toggle, tabs/accordion, forms, progress, alerts,
cookie banner — with the dark-mode toggle wired up.

`_header-footer-preview.html` does the same for the Iteration 3 navigation
chrome — real header, dropdowns, mega menu, mobile offcanvas, search
popup, scroll progress, back-to-top, and footer — wrapped around dummy
filler sections so scroll-driven behavior is actually visible.

`_hero-sections-preview.html` shows all 8 Iteration 4 hero variants stacked
with the same real chrome, so animations, counters, and the SaaS video
popup can all be checked live.

`_sections-preview.html` does the same for all 14 Iteration 5 reusable
sections — sliders, pricing toggle, accordion, filterable gallery with
lightbox, and forms, all in one scroll.

None of these files are part of the final page set, and none will be
linked from the finished theme.

## Header, navigation & footer (Iteration 3)

All embedded directly in `html-boilerplate.html`, so every future page
inherits it automatically:

- **Header:** `.site-header` — use `--solid` for inner pages or
  `--transparent` for pages with a hero directly beneath (Iteration 4).
  Shrinks and gains a background past a small scroll threshold via
  `.is-scrolled` (`navigation.js`).
- **Desktop nav:** `.site-nav` with two dropdown patterns — a simple
  `.site-nav__dropdown` (Company) and a full `.mega-menu` with columns +
  a promo card (Services). Opens on hover for pointer users, on click for
  touch/keyboard; Escape and outside-click close it.
- **Mobile nav:** `.mobile-nav` inside a `.drawer-t` offcanvas, with
  submenus collapsing via Bootstrap's Collapse (no extra JS needed).
- **Search popup:** full-viewport overlay, opened via `[data-search-open]`
  or `Ctrl/Cmd+K`, closed via Escape, outside click, or `[data-search-close]`.
- **Scroll progress bar:** `#scrollProgress`, fixed at the very top of the
  viewport, fills as the page scrolls.
- **Back to top:** `#backToTop`, appears after ~480px of scroll, uses the
  shared Lenis instance (`window.auroraLenis`) for a smooth scroll.
- **Footer:** `.site-footer` — brand/about column, Quick Links, Resources,
  and a newsletter column, all built from the `footer-widget-t` atoms,
  plus a bottom bar with copyright (auto-updates via `#footerYear`) and
  legal links.
- **Page banner:** `.page-banner` — the dark, mesh-gradient strip inner
  pages use to carry an `<h1>` + `.breadcrumb-t`, ready for Iterations 7-9.

`_header-footer-preview.html` assembles the real boilerplate chrome with
dummy scroll-filler sections so the sticky header, dropdowns, mega menu,
mobile offcanvas, search popup, scroll progress, and back-to-top can all be
checked live in one file before real page content exists.

## Reusable page sections (Iteration 5)

Fourteen `<section>` blocks, continuing `sections.css`, cover every item on
the brief (Partners, Clients, and Logo Slider are one consolidated section
since they're the same "logo strip" pattern with three names):

- **Features** — `.features-grid` of `feature-card`s, plus an alternate
  `.features-list` (icon-left rows) for denser feature sets
- **Services** — `.services-grid` of numbered `service-card`s
- **About** — split media (with an overlapping accent photo) + checklist +
  founder signature block
- **Statistics** — dark `.stats-section` band with animated counters
- **Timeline** — intro copy + `.timeline-t` (Iteration 2)
- **Partners / Clients / Logo Slider** — one auto-playing Swiper strip,
  `data-swiper='{"loop":true,...}'` driving the new generic Swiper
  initializer in `components.js`
- **Testimonials** — Swiper carousel of `testimonial-card`s with dot
  pagination
- **Pricing** — `.pricing-toggle-t` + a 3-card `.pricing-grid`
- **FAQ** — `.accordion-t` + a "still have questions" support callout
- **Gallery** — `.tabs-t--pills` category filters wired to a new
  `data-filterable` gallery filter helper, feeding the Iteration 2 lightbox
- **Video Section** — full-bleed background image + play trigger opening
  the shared video modal
- **CTA** — centered gradient banner
- **Newsletter** — compact bordered banner with `.newsletter-form-t`
- **Contact** — info list + map frame, paired with a validated form card

Two small additions to `components.js` power these: a generic
`data-swiper` JSON-config Swiper initializer (any slider becomes
`new Swiper(el, {...defaults, ...yourOptions})` declaratively), and a
category-filter helper for the gallery grid.

`_sections-preview.html` stacks all 14 in a plausible page order with the
real header/footer chrome, so the sliders, pricing toggle, lightbox, and
gallery filters can all be exercised together.

## Utility pages (Iteration 9)

Sixteen pages split into two chrome patterns:

**Full header/footer (8):** `pricing.html` (toggle + 3-card grid + comparison
table + FAQ), `faq.html` (categorized accordions), `contact.html` (info +
form + map — and now genuinely exists, since every earlier page linked to
it), `book-appointment.html` (date/time booking form), `request-quote.html`
(multi-field project brief form), `newsletter.html` (dedicated signup with
social proof), `thank-you.html` and `success.html` (both reuse the
Iteration 2 `.empty-state-t` pattern for confirmation states).

**Standalone, minimal chrome (8):** a new `build_standalone_page()` helper
skips the full header/mega-menu/footer entirely — these pages get only a
slim logo+theme-toggle bar (or nothing at all) instead. `login.html`,
`register.html`, `forgot-password.html`, `reset-password.html` use a
centered `.auth-card`; `404.html` and `500.html` use a centered
`.error-code` gradient number; `coming-soon.html` and `maintenance.html`
are fully immersive dark full-viewport pages with no topbar at all —
`coming-soon.html` includes a live `.countdown-timer` driven by a new
`data-countdown` attribute in `components.js`. All eight share a new
`standalone.css`.

The header CTA area also gained a **Log In** link now that `login.html`
exists, added to both desktop and mobile nav — which meant regenerating
every previously-built page sharing that header, all re-verified
afterward.

Every one of the project's 42 real pages was re-checked this iteration:
balanced tags, no duplicate IDs, no unresolved placeholders, valid inline
Swiper JSON.

## Blog system (Iteration 8)

Five pages, sharing a new `blog.css` (justified the same way `sections.css`
and `components.js` were: a cohesive sub-system reused across five pages,
so it earns its own file):

- **`blog.html`** (Blog Grid) — category pill-filters wired to the
  Iteration 5 filter helper (now generalized via a `data-filter-items`
  attribute so it works on `.blog-card` as well as `.gallery-t__item`),
  plus pagination
- **`blog-list.html`** (Blog List) — horizontal `.blog-list-item` rows +
  a sticky `.blog-sidebar` (search, categories with counts, recent posts,
  tag cloud widgets)
- **`blog-details.html`** — full `.article-content` typography (headings,
  blockquote, lists, inline code), share row, `.author-box`, and threaded
  `.comment-item` comments with a comment form
- **`categories.html`** — a single category archive (Design) demonstrating
  the pattern, with the categories widget showing its active state
- **`authors.html`** — a single author archive (Sara Lindqvist) with a
  profile header and her posts, following the same one-representative-page
  convention as `team-details.html` / `service-details.html`

## Company &amp; service pages (Iteration 7)

Thirteen more real pages, all built on the same `page-banner` (dark strip
with `<h1>` + `.breadcrumb-t`) established in Iteration 3, with
`site-header--transparent` so the header blends into the banner until
scrolled — consistent with every inner page in the theme:

**Company:** `about.html`, `team.html` (grid, links to) `team-details.html`
(individual profile with skills + socials), `careers.html` (benefits grid +
`.job-listing` rows, new `careers.css`) linking to `career-details.html`
(job description + sticky apply sidebar + application modal),
`testimonials.html` (full grid), `partners.html` (partner tiers),
`clients.html` (logo wall + stats + testimonials).

**Services:** `services.html` (full grid + process timeline),
`service-details.html` (single service deep-dive + related services),
`industries.html` (industry grid), `solutions.html` (three bundled
packages + FAQ), `case-studies.html` (result-chip cards, new
`case-studies.css`).

The desktop nav's Company dropdown and Services mega menu now also link to
Partners, Clients, and Solutions (added this iteration), and the
appropriate dropdown/mega-menu trigger picks up an `is-active` state on
every page in its family — handled by two new `build_page()` parameters,
`nav_active_group` ("company"/"services") and `page_stylesheet`, in the
project's internal page-assembly script.

Every page passed the same integrity suite as previous iterations:
balanced tags, no duplicate IDs, no unresolved placeholders, valid inline
Swiper JSON, and correct active-nav-state verification.

## Home page variants (Iteration 6)

Eight complete, real pages — the theme's first non-preview deliverables —
each pairing its Iteration 4 hero with a curated, narrative-appropriate
selection of Iteration 5 sections (not all 14 on every page; that would be
repetitive). All share the real header/footer chrome from
`html-boilerplate.html`:

| Page | Hero | Sections after hero |
|---|---|---|
| `index.html` (Corporate) | Corporate | Logo strip → Services → About → Statistics → Testimonials → CTA |
| `index-saas.html` | SaaS | Logo strip → Features → Video → Pricing → FAQ → CTA |
| `index-startup.html` | Startup (transparent header) | Statistics → Features (list) → Timeline → Testimonials → CTA |
| `index-agency.html` | Agency | Services → Gallery (filterable + lightbox) → About → Testimonials → CTA |
| `index-it.html` | IT Company (transparent header) | Statistics → Services → Features (list) → Testimonials → FAQ → CTA |
| `index-ai.html` | AI Product (transparent header) | Logo strip → Features → Video → Pricing → CTA |
| `index-marketing.html` | Marketing | Statistics → Services → Testimonials → Pricing → FAQ → Newsletter |
| `index-consulting.html` | Consulting | Logo grid → Services → About → Timeline → CTA → Contact |

`site-header--transparent` is used on the three dark-hero pages (Startup,
IT, AI) so the header blends into the hero until scrolled; the five
light-hero pages use `site-header--solid`. All 8 were generated from
`html-boilerplate.html`'s shared chrome so a change to the header/footer
only needs to happen once per file, then reapplied — see
`assets/css/pages/README.md` if a specific home page ever needs its own
override stylesheet.

Every page passes the same integrity checks used throughout this project:
balanced tags, no duplicate element IDs, no unresolved template
placeholders, and valid inline Swiper JSON configs.

## Building a new page

1. Copy `html-boilerplate.html` → rename (e.g. `about.html`).
2. Replace `{{PAGE_TITLE}}`, `{{PAGE_DESCRIPTION}}`, `{{PAGE_URL}}`,
   `{{OG_IMAGE_URL}}`.
3. Drop the header/footer partials in once Iteration 3 ships them.
4. Build the page body using `.section`, `.container-t-*`, and components
   from `components.css` (Iteration 2 onward).
5. If the page needs unique styling, add `assets/css/pages/[name].css` and
   link it after `style.css`.

## Roadmap

| Iteration | Scope | Status |
|---|---|---|
| 1 | Foundation, tokens, theme engine, JS architecture | ✅ Done |
| 2 | All reusable UI components | ✅ Done |
| 3 | Header, mega menu, mobile nav, footer | ✅ Done |
| 4 | Hero section variants | ✅ Done |
| 5 | Reusable page sections | ✅ Done |
| 6 | Home page variants | ✅ Done |
| 7 | Company &amp; service pages | ✅ Done |
| 8 | Blog system | ✅ Done |
| 9 | Utility pages | ✅ Done |
| 10 | Final optimization, audit, documentation | ✅ Done |
| 11 | Legal, Portfolio &amp; Starter pages, broken-link sweep | ✅ Done |

---

**Project complete: 49 pages**, tokenized design system, full component
library, 8 hero variants, 14+ reusable sections, 8 home page variants,
complete company/service/blog/utility/legal/portfolio page sets, a genuine
accessibility + SEO + performance audit with real fixes applied, zero
broken internal links, and the customization/deployment guides above.
