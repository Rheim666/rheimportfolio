# Rhazzel Portfolio Implementation Plan (v2, ReactBits refactor)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved single-page Astro art portfolio for Rhazzel Akemie L. Dueñas around ReactBits components (Pixel Snow, Text Pressure, Tech Text, Infinite Spiral, Flex Carousel, Circular Gallery, Pill Nav), a shared artwork viewer, one ASCII flower on Contact, and GitHub Pages deployment.

**Architecture:** One static Astro page of section components. Content and artwork metadata live in `src/data/`. The seven ReactBits components are vendored as source under `src/vendor/reactbits/` and wrapped by small React islands in `src/components/react/` that share three rules: a static fallback always exists, a canvas mounts only while its section is on screen, and only one live canvas exists at a time. GSAP + Lenis still drive page choreography. Logic is unit-tested with Vitest; layout and behavior are verified in a real browser with Playwright.

**Tech Stack:** Astro (existing scaffold) + `@astrojs/react`, TypeScript, plain CSS, GSAP + ScrollTrigger, Lenis, vendored ReactBits (CSS variants), `@fontsource` fonts, Vitest, Playwright, `@axe-core/playwright`, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-03-rhazzel-portfolio-design-v2.md`. It replaces `...-design.md` (v1) wherever they differ; executors read both. Her flower source is in the project files: `index.html`, `style.css`, `script.js`, `data.js`.

## Global Constraints

- Follow `AGENTS.md` and the existing scaffold. Read `astro.config.mjs`, `package.json`, `AGENTS.md`, and every folder under `src/` before Task 1; adapt paths below to what exists.
- Palette: `--plum-deep #241a22`, `--plum #372d36`, `--pink #e5a9bf`, `--blush #fddddd`. Gradients and effect colors use only these. (Open check: the blush hex was read from a blurry screenshot; confirm with Rhazzel.)
- Name, exact: `Rhazzel Akemie L. Dueñas`.
- Every piece is shown at its intrinsic ratio on its gallery card, uncropped and unstretched. If a component cannot do this, the card letterboxes the full piece on a plum card. Never `object-fit: cover` on artwork.
- Never show a copy of a piece while the original is visible. Home, About, and Contact contain no paintings. No photo of Rhazzel.
- Self-development order: introduction poster, business card, conflict management poster. The 800×2000 poster keeps its full height. The centered resting piece is flat (rotation 0); neighbors may curve.
- Colorized: 5 pieces (4 at 1530×2048, 1 at 2048×1530). Black and white: 3 (2000×1500, 1200×1700, 1200×1200). Self-development: 1536×2048, 1334×2000, 800×2000.
- Every section is at least `100svh`.
- DOM animation uses only `transform`, `opacity`, `clip-path`, with `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`. Budget: 60 fps desktop, steady 30 or better on a mid-range phone.
- Reduced motion: no smooth-scroll layer, no intro, no snow, no parallax or scrubbed wipes; galleries render as static figures; flower fully bloomed and still.
- Content stays visible with JavaScript disabled: all 11 pieces and their text are in the HTML.
- Fonts self-hosted via `@fontsource` (no Google Fonts requests). Display: Cormorant Garamond. Sans: Inter. Mono (flower): JetBrains Mono. Text Pressure font: a variable font with `wght` and `wdth` axes and a working `ñ` (plan call: Roboto Flex from `@fontsource-variable/roboto-flex`; the builder may substitute).
- Images through `astro:assets`; originals in `src/assets/artworks/` are never modified. Gallery copies: longest side at most 1600 px. Viewer copies: longest side at most 2400 px, requested only when the viewer opens.
- ReactBits install uses the plain-CSS variant of each page's install command (the pages show `...-TS-TW`; choose the CSS tab). Check the repository license before shipping.
- Contact is `mailto:` and `tel:` links, no form. Email, phone, profiles are placeholders. Bio, tagline, intro, skills, captions, descriptions are DRAFT copy with no unverifiable claims.
- Deploy: GitHub Pages via GitHub Actions. `site` and `base` use placeholders until the repo name is known. All internal URLs respect `import.meta.env.BASE_URL`.

## Review Focus

1. WebGL unavailable or context lost (older phones, blocked GPU): the static figures stay, all 11 pieces visible and clickable. Pinned in Task 7.
2. JavaScript off, or reduced motion on: nothing stuck at `opacity: 0`, galleries show as readable figures at original ratio, no snow. Pinned in Tasks 4, 7, 9, 10, 11.
3. Wheel or touch scroll over a gallery must scroll the page, not trap it. Pinned in Tasks 9, 10, 11.
4. Phone width 390×844 and rotation mid-drag: no horizontal scroll, the 2:5 poster is not shrunk or cropped, canvases resize without going blank. Pinned in Tasks 9, 10, 11.
5. Rapid viewer open/close, Esc, arrow keys at the ends, tab hidden mid-animation: focus returns to the opened card, canvas pauses and resumes. Pinned in Tasks 6 and 7.

## File Structure

```
src/data/        works.ts, galleryItems.ts, site.ts, flowers/carnationBouquet.json
src/styles/      tokens.css, global.css
src/layouts/     Base.astro
src/pages/       index.astro  (vet.astro exists only during Tasks 5 to 11)
src/vendor/reactbits/   PixelSnow, TextPressure, TechText, InfiniteSpiral, FlexCarousel, CircularGallery, PillNav
src/components/  Intro, Hero, About, ColorWall (Spiral section), BwRooms (Carousel section), SelfDev, Contact, Viewer, GalleryFallback (.astro)
src/components/react/  types.ts, hooks.ts, reportCards.ts, SnowBackground, PressureTitle, TechTitle,
                       SpiralGallery, FlexRow, CircleGallery, PillNavBar (.tsx)
src/scripts/     motion/{env,gsap,scroll,reveal}.ts, canvasBudget.ts, viewer.ts, chapters.ts,
                 intro.ts, cursor.ts, flowers/{types,config,scene,mount}.ts
scripts/         make-placeholders.mjs, extract-flowers.mjs
docs/superpowers/notes/reactbits-vetting.md
tests/unit/      tokens, works, galleryItems, site, flowers-data, scene, env, budget
tests/e2e/       smoke, motion, vetting, viewer, spiral, flex, circle, hero, about-contact, nav, budget, audit
.github/workflows/deploy.yml
```

---

### Task 1: Foundation, React, tokens, fonts, test tooling

**Files:** Modify `package.json`, `astro.config.mjs` (add `react()` integration). Create `vitest.config.ts` (`getViteConfig` from `astro/config`), `playwright.config.ts` (build then preview), `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/Base.astro`, `tests/unit/tokens.test.ts`, `tests/e2e/smoke.spec.ts`.

**Interfaces:**
- Produces: CSS vars `--plum-deep --plum --pink --blush --font-display --font-sans --font-mono --font-pressure --ease-out --dur-1 (0.4s) --dur-2 (0.8s) --dur-3 (1.2s)`. `Base.astro` props `{ title: string; description?: string }` with default slot; `<body data-theme="dark">`; inline script adds `js` class to `<html>`.

- [ ] **Step 1: Write failing tests.** `tokens.test.ts`: `tokens.css` contains `#241a22`, `#372d36`, `#e5a9bf`, `#fddddd`. `smoke.spec.ts`: `home loads without console errors`; `makes no request to fonts.googleapis.com or fonts.gstatic.com`; after `document.fonts.ready`, `document.fonts.check('16px "Cormorant Garamond"', 'ñ')` and `document.fonts.check('16px "Roboto Flex"', 'ñ')` are true.
- [ ] **Step 2: Run** `npx vitest run tests/unit/tokens.test.ts` and `npx playwright test tests/e2e/smoke.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Install `@astrojs/react react react-dom @types/react @types/react-dom gsap lenis @fontsource/cormorant-garamond @fontsource-variable/inter @fontsource-variable/roboto-flex @fontsource/jetbrains-mono vitest @playwright/test @axe-core/playwright`. Import font CSS in `Base.astro`. Add `test` and `test:e2e` scripts.
- [ ] **Step 4: Run both again.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: foundation, react, palette tokens, fonts, test tooling`.

### Task 2: Artwork data, image pipeline, gallery items

**Files:** Create `src/data/works.ts`, `src/data/galleryItems.ts`, `scripts/make-placeholders.mjs`, `tests/unit/works.test.ts`, `tests/unit/galleryItems.test.ts`. Create images under `src/assets/artworks/{colorized,bw,selfdev}/`.

**Interfaces:**
- Produces: `type Category = 'colorized' | 'bw' | 'selfdev'`; `interface Artwork { id: string; category: Category; title: string; year: string; medium: string; alt: string; description: string; caption?: string; image: ImageMetadata }`; exports `colorized`, `bw`, `selfdev`, `allWorks: Artwork[]`; `ratio(a: Artwork): number` (width ÷ height). Self-development ids in order: `introduction-poster`, `business-card`, `conflict-management-poster`.
- Produces: `interface GalleryItem { id: string; group: Category; title: string; year: string; medium: string; description: string; alt: string; width: number; height: number; src: string; fullSrc: string }` (`width`/`height` are the intrinsic original size); `GALLERY_MAX_PX = 1600`; `FULL_MAX_PX = 2400`; `buildGalleryItems(works: Artwork[]): Promise<GalleryItem[]>` using `getImage` from `astro:assets` (WebP; `src` longest side `min(original, 1600)`, `fullSrc` longest side `min(original, 2400)`).

- [ ] **Step 1: Write failing tests.** `works.test.ts`: `colorized.length === 5`, `bw.length === 3`, `selfdev.length === 3`, `allWorks.length === 11`; colorized has exactly four with `ratio` ≈ 0.747 (±0.01) and one ≈ 1.339; bw ratios sorted ≈ `[0.706, 1.0, 1.333]`; selfdev ratios in order ≈ `[0.75, 0.667, 0.4]`; ids unique; every `alt` and `description` non-empty. `galleryItems.test.ts`: `buildGalleryItems(allWorks)` returns 11 items; every `width/height` matches its work's `ratio` within 0.001; no item has `src === fullSrc`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/works.test.ts tests/unit/galleryItems.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** `make-placeholders.mjs` (uses `sharp`) creates a plum/pink placeholder PNG at each spec size only if missing, named `colorized-01..05.png`, `bw-01..03.png`, `introductionposter.png`, `businesscard.png`, `conflictmanagement.png`. Real files replace them by name. `works.ts` imports each image; titles, years, alt text, descriptions marked `// DRAFT`.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: artwork data, placeholders, gallery items`.

### Task 3: Site content and page shell

**Files:** Create `src/data/site.ts`, `src/pages/index.astro`, section stub components, a plain-HTML nav stub, `tests/unit/site.test.ts`. Modify `tests/e2e/smoke.spec.ts`.

**Interfaces:**
- Produces: `site: { name: string; tagline: string; intro: string; bio: [string, string]; skills: { label: string; items: string[] }[]; contact: { email: string; phone: string; profiles: { label: string; url: string }[] } }`. Section ids: `home about colorized bw selfdev contact` (`colorized` and `bw` inside a wrapper with id `works`). `navLinks: { label: string; href: string }[]` exported from `site.ts`: Home `#home`, About `#about`, Works `#colorized`, Self-dev `#selfdev`, Contact `#contact`.

- [ ] **Step 1: Write failing tests.** Unit: `site.name === 'Rhazzel Akemie L. Dueñas'`; `site.bio.length === 2`; email matches `/^[^@\s]+@[^@\s]+$/`; phone matches `/^\+?[\d\s-]+$/`; profiles include a LinkedIn entry; every `navLinks` href is `#` + one of the section ids. E2E: `every section is at least viewport height`; `every nav link target exists`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/site.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `site.ts` with DRAFT copy and placeholder contact details; shell sections with `min-height: 100svh`.
- [ ] **Step 4: Run unit and e2e.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: site content and page shell`.

### Task 4: Motion foundation (smooth scroll, reveals, JS-off safety)

**Files:** Create `src/scripts/motion/{env,gsap,scroll,reveal}.ts`, `tests/unit/env.test.ts`, `tests/e2e/motion.spec.ts`. Modify `Base.astro`, `global.css`.

**Interfaces:**
- Produces: `prefersReducedMotion(): boolean`; `isCoarsePointer(): boolean`; `gsap.ts` exports `gsap` and `ScrollTrigger` (registered once); `initSmoothScroll(): { destroy(): void; scrollTo(target: string | number): void }` (no-op object under reduced motion; also dispatches nothing, but exposes itself as `window.__smoothScroll` so React islands can call `scrollTo`); `initReveals(root?: ParentNode): void` for `data-reveal="rise" | "fade" | "lines" | "curtain"`. CSS hides `[data-reveal]` only under `html.js`.

- [ ] **Step 1: Write failing tests.** Unit: with `matchMedia` mocked, `prefersReducedMotion()` returns the mocked value. E2E: `with JS disabled every [data-reveal] has opacity 1`; `with reduced motion every [data-reveal] has opacity 1 without scrolling`; `with motion on a below-fold [data-reveal] goes from opacity 0 to 1 after scroll`.
- [ ] **Step 2: Run** the unit test and `npx playwright test tests/e2e/motion.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Lenis drives off `gsap.ticker`; anchor clicks call `scrollTo`. Reveals use ScrollTrigger once per element; `lines` splits text into masked lines.
- [ ] **Step 4: Run both.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: motion foundation`.

### Task 5: ReactBits vetting spike and vendored components

**Files:** Create `src/vendor/reactbits/<Name>/` for `PixelSnow`, `TextPressure`, `TechText`, `InfiniteSpiral`, `FlexCarousel`, `CircularGallery`, `PillNav`, each with a `SOURCE.md` (install command used, variant, date, license note); `src/pages/vet.astro` (temporary page mounting each component with the 11 real items); `tests/e2e/vetting.spec.ts`; `docs/superpowers/notes/reactbits-vetting.md`.

**Interfaces:**
- Produces: for each of the four artwork-facing components (`InfiniteSpiral`, `FlexCarousel`, `CircularGallery`; plus `PillNav` for its props), a verdict line in the notes file, one of `adapt` (component can take per-item aspect ratios), `letterbox` (fixed card shape; piece letterboxed on plum), or `replace` (unusable; report to the partner, do not continue the dependent task). The notes file also records: runtime dependencies added, whether the component touches wheel/touch scroll, WebGL or DOM, and measured frame rate on desktop and, if available, a mid-range phone.
- Produces the shared card-report contract used by Tasks 9 to 11: each gallery host element carries `data-cards` = JSON `{ id: string; w: number; h: number; rot: number }[]`, where `w`/`h` are the rendered CSS-pixel size of the **artwork itself** inside its card (so letterboxing is measured the same way as an adapted card) and `rot` is the card's rotation in degrees.

- [ ] **Step 1: Write failing test** (`vetting.spec.ts`, against `/vet`): for each of Spiral, Flex, Circle at 1440×900: `mounts without console errors`; `host has data-cards listing every piece of its group`; `each reported w/h matches intrinsic ratio within 1%`; `mouse wheel over the component changes window.scrollY`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/vetting.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Install and adapt.** Vendor each component with the CSS-variant install command from its page (user may supply the source files if the executor has no network). Add the runtime dependencies they import. Adapt `InfiniteSpiral`, `FlexCarousel`, `CircularGallery` to take `GalleryItem[]`, per-item aspect, and to write `data-cards` directly (`host.dataset.cards = JSON.stringify(...)`); Task 7 later wraps this as `reportCards` and the wrappers switch to it. Record verdicts and measurements in the notes file.
- [ ] **Step 4: Run.** Expected: PASS for every component whose verdict is `adapt` or `letterbox`. A `replace` verdict stops the plan: report it to the partner before Task 9, 10, or 11.
- [ ] **Step 5: Commit** `chore: vendor reactbits components and vetting notes`.

### Task 6: Shared viewer

**Files:** Create `src/components/Viewer.astro`, `src/scripts/viewer.ts`, `tests/e2e/viewer.spec.ts`. Modify `index.astro`.

**Interfaces:**
- Produces: DOM event `viewer:open` with `detail: ViewerOpenDetail = { id: string; group: Category; originRect: { x: number; y: number; width: number; height: number } }` dispatched on `document`; `initViewer(): void`. Item data comes from `<script type="application/json" id="viewer-data">` holding all 11 `GalleryItem`s. The opened element is `role="dialog" aria-modal="true"` and shows title, year, medium, description and the full image from `fullSrc`. `selfdev` opens in read mode (zoom buttons, drag to pan).
- Consumes: `GalleryItem` (Task 2), `prefersReducedMotion` (Task 4).

- [ ] **Step 1: Write failing tests** (dispatch `viewer:open` from the page): `opens a dialog with title and description`; `no request for any fullSrc URL happens before the first open`; `the full image's naturalWidth is larger than the gallery src`; `Escape closes and focus returns to the element that was focused before opening`; `ArrowRight and ArrowLeft move within the group and wrap`; `rapid double dispatch never leaves two dialogs`; `selfdev read mode: Zoom in increases scale and drag pans`; `background page does not scroll while open`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/viewer.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Opening uses a shared-element (FLIP) move from `originRect` to full size with a fading, blurred backdrop; closing reverses it. Reduced motion: plain fade. Focus trap; swipe on touch; description as real text.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: shared artwork viewer`.

### Task 7: Gallery foundation (fallback, visibility, canvas budget)

**Files:** Create `src/components/GalleryFallback.astro`, `src/components/react/{types,hooks,reportCards}.ts(x)`, `src/scripts/canvasBudget.ts`, `tests/unit/budget.test.ts`, `tests/e2e/budget.spec.ts`.

**Interfaces:**
- Produces: `GalleryFallback.astro` props `{ items: GalleryItem[]; group: Category }`: a list of `<figure>`s, each an `<img>` at intrinsic `width`/`height` (CSS `aspect-ratio`, never `cover`) inside a `<button data-viewer-id>` that dispatches `viewer:open`; present in the HTML always (no-JS, reduced motion, WebGL failure). When the host has `data-live="true"` the figures are visually hidden but stay focusable.
- Produces: `interface GalleryProps { items: GalleryItem[]; group: Category }`; `interface CardReport { id: string; w: number; h: number; rot: number }`; `reportCards(host: HTMLElement, cards: CardReport[]): void` (writes `host.dataset.cards`); `useVisibility(ref: RefObject<HTMLElement>, opts?: { enter?: number; leave?: number }): boolean` (defaults enter 0.3, leave 0.15 visible fraction, via IntersectionObserver); `useLease(id: string, wanted: boolean): boolean`.
- Produces: `canvasBudget.ts`: `interface CanvasLease { release(): void }`; `requestCanvas(id: string): Promise<CanvasLease>` (resolves when fewer than `MAX_LIVE = 1` leases are held; waiters are served in request order); `liveCount(): number`.

- [ ] **Step 1: Write failing tests.** Unit (`budget.test.ts`): `first request resolves immediately`; `second request stays pending until the first lease is released`; `release is idempotent`; `liveCount never exceeds 1`. E2E (`budget.spec.ts`): scrolling the whole page in 300px steps, `document.querySelectorAll('canvas[data-live]').length` is at most 1 at every step; `with WebGL disabled every gallery section still shows all its figures`; `with reduced motion no canvas[data-live] exists`; `with JS disabled all 11 img elements exist in the HTML`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/budget.test.ts` and `npx playwright test tests/e2e/budget.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Each island: render the fallback, request a lease only when visible and WebGL is available, mark its canvas `data-live`, and release the lease on leave, hidden tab, unmount, or `webglcontextlost`.
- [ ] **Step 4: Run both.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: gallery foundation with static fallback and canvas budget`.

### Task 8: Hero (Pixel Snow, Text Pressure, intro)

**Files:** Create `src/components/{Hero,Intro}.astro`, `src/components/react/{SnowBackground,PressureTitle}.tsx`, `src/scripts/intro.ts`, `tests/e2e/hero.spec.ts`.

**Interfaces:**
- Produces: `SnowBackground({ paused?: boolean })` (default export; pink and blush flakes on transparent so plum shows; lower density on coarse pointers; renders a static plum-to-pink gradient when reduced motion or no WebGL); `PressureTitle({ text: string })` (renders the component with `aria-hidden` and keeps the real text as visually hidden content); `playIntro(): Promise<void>` (plum screen, name drawn by a pink line, arch wipe up; skippable by click or scroll; once per session via `sessionStorage` inside try/catch).
- Consumes: `requestCanvas`, `useVisibility`, `useLease` (Task 7); `site`; `initReveals`.

- [ ] **Step 1: Write failing tests:** the hero `h1` text is `Rhazzel Akemie L. Dueñas`; the text `Portfolio` exists in the DOM; `intro overlay is removed within 4s`; `a reload in the same session skips the intro`; `with reduced motion no intro overlay and no canvas[data-live] appear`; `with storage blocked the intro still plays and completes`; `the hint line "move your cursor through the snow" shows then disappears after the first pointer movement`; `scrolling past the hero releases the snow canvas`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/hero.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Name rises line by line from a mask; palette gradients under the snow; scroll cue pulses; touch hint reads "tap to play with the snow".
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: hero with pixel snow, text pressure, intro`.

### Task 9: Colorized, Infinite Spiral

**Files:** Create `src/components/react/SpiralGallery.tsx`, `src/components/ColorWall.astro`, `tests/e2e/spiral.spec.ts`. Modify `index.astro`.

**Interfaces:** Produces `SpiralGallery(props: GalleryProps)` (default export; wraps vendored `InfiniteSpiral`, five cards, writes `data-cards` via `reportCards`, dispatches `viewer:open` on card click or Enter). Consumes `colorized` items, `GalleryFallback`, `useVisibility`, `useLease`, `reportCards`.

- [ ] **Step 1: Write failing tests** at 1440×900 and 390×844: `data-cards lists five pieces, each w/h within 1% of intrinsic ratio`; `no horizontal overflow` (`scrollWidth <= innerWidth`); `wheel over the spiral scrolls the page`; `clicking a card dispatches viewer:open and opens the viewer with that piece`; `with reduced motion the five figures render at original ratio and open the viewer`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/spiral.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** on `--plum-deep` with a pink glow; on phones reduce card count in view and texture size; follow the Task 5 verdict (`adapt` or `letterbox`).
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: colorized infinite spiral`.

### Task 10: Chapter transitions and black-and-white Flex Carousel

**Files:** Create `src/components/react/FlexRow.tsx`, `src/components/BwRooms.astro`, `src/scripts/chapters.ts`, `tests/e2e/flex.spec.ts`.

**Interfaces:** Produces `FlexRow(props: GalleryProps)` (default export; vendored `FlexCarousel`; equal-height row of the three pieces; non-looping, edge-clamped mode if looping would show a visible copy); `initChapters(): void`, which sets `document.body.dataset.theme` to `'dark' | 'light'` as chapters are entered and runs the scrubbed plum-to-blush flip with the pink arch sweep (and reverse). Consumes `bw` items, `GalleryFallback`, hooks, `reportCards`, `gsap.ts`.

- [ ] **Step 1: Write failing tests:** `scrolling to #bw sets body data-theme to light; back to #colorized sets dark; entering #selfdev sets dark`; at 1440×900 and 390×844: `data-cards lists three pieces within 1% of intrinsic ratio`; `no two data-cards entries share an id inside the viewport at once`; `no horizontal overflow`; `wheel over the carousel scrolls the page`; `clicking a piece opens the viewer`; `with reduced motion theme changes instantly and figures show at original ratio`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/flex.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** on `--blush` with `--plum-deep` text; title and year beside each piece in the fallback layout.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: chapter transitions and flex carousel`.

### Task 11: Self-development, Circular Gallery

**Files:** Create `src/components/react/CircleGallery.tsx`, `src/components/SelfDev.astro`, `tests/e2e/circle.spec.ts`.

**Interfaces:** Produces `CircleGallery(props: GalleryProps)` (default export; vendored `CircularGallery`; centered card flat). Consumes `selfdev` items (viewer opens in read mode via `group: 'selfdev'`), `GalleryFallback`, hooks, `reportCards`. Each piece has a DRAFT caption shown as page text beside the gallery.

- [ ] **Step 1: Write failing tests** at 1440×900 and 390×844: `data-cards lists the three pieces in order introduction poster, business card, conflict management poster`; `each piece's w/h within 1% of intrinsic ratio, the 2:5 poster at full height`; `the centered piece reports rot within 0.5deg of 0 once settled`; `no horizontal overflow`; `wheel over the gallery scrolls the page`; `each piece has a caption`; `clicking a piece opens the viewer in read mode`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/circle.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** on `--plum`; settle on the centered piece after drag; the business card gets a slight lift and shadow in its fallback figure.
- [ ] **Step 4: Run.** Expected: PASS. Then delete `src/pages/vet.astro`.
- [ ] **Step 5: Commit** `feat: self-development circular gallery`.

### Task 12: About

**Files:** Create/modify `src/components/About.astro`, `src/components/react/TechTitle.tsx`, `tests/e2e/about-contact.spec.ts`.

**Interfaces:** Produces `TechTitle({ text: string; as?: 'h1' | 'h2' })` (default export; vendored `TechText`; real text kept for screen readers and reduced motion). Consumes `site`, `initReveals`.

- [ ] **Step 1: Write failing tests:** `about shows two bio paragraphs and the skills list`; `about contains no img elements`; `section titles are real heading text in the DOM`; `text uses data-reveal and is visible after scroll`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/about-contact.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** text-only About: large type, palette shapes (pills, arches), skills as a typographic list. Use `TechTitle` on the short section titles of About and the gallery sections.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: about section and tech titles`.

### Task 13: Flower data and scene builder (Carnation Bouquet only)

**Files:** Create `scripts/extract-flowers.mjs`, `src/data/flowers/carnationBouquet.json`, `src/scripts/flowers/{types,config,scene}.ts`, `tests/unit/flowers-data.test.ts`, `tests/unit/scene.test.ts`.

**Interfaces:**
- Produces: `type FlowerId = 'carnationBouquet'`; `interface FlowerData { w: number; h: number; chars: string[]; cols: string[] }`; `interface FlowerConfig { pad: number; root: number; heads: [number, number][] }`; `interface FlowerPalette` (same fields as the original `PALETTES.rose`); `interface Cell` and `interface Scene { w: number; h: number; cells: Cell[]; hx: number; hy: number; uMax: number; pal: FlowerPalette; pivX: number; pivY: number }` (renderer owns per-cell offset and velocity arrays); `buildScene(src: FlowerData, cfg: FlowerConfig, pal: FlowerPalette): Scene`; `loadFlower(id: FlowerId): Promise<{ data: FlowerData; cfg: FlowerConfig }>` (dynamic import); `PORTFOLIO_PALETTE: FlowerPalette` (glow, hover, flash, dust from `--pink` and `--blush`).
- Config from the original `CONFIG[1]`: `{ pad: 4, root: 64, heads: [[32,11],[76,15],[47,27],[27,36]] }`. (Adding the Pink Carnation later is data only: entry 0, `{ pad: 14, root: 79, heads: [[57,18],[111,21],[138,38],[31,43],[88,45]] }`.)

- [ ] **Step 1: Write failing tests.** Data: carnationBouquet is 110×55; `chars.length === h`; every `chars[y].length === w`; every `cols[y].length === w * 6`. Scene: `buildScene` is deterministic (two builds deep-equal); `cells.length > 0`; every cell `x` in `[0, w)`, `y` in `[0, h)`; `uMax > 0`; distinct `head` ids among petal cells equal `cfg.heads.length`; at least one stem cell exists.
- [ ] **Step 2: Run** `npx vitest run tests/unit/flowers-data.test.ts tests/unit/scene.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** `extract-flowers.mjs` evaluates the project's `data.js` in a `vm` context and writes entry 1 as JSON. Port `buildScene` and its helpers (heap router, k-means head split, stem smoothing, leaf assignment, timing constants) faithfully from `script.js`, typed, with no DOM access.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: ascii flower data and scene builder`.

### Task 14: Flower renderer and Contact

**Files:** Create `src/scripts/flowers/mount.ts`, `src/components/Contact.astro`, `tests/e2e/flowers.spec.ts`; extend `tests/e2e/about-contact.spec.ts`. Modify `global.css`.

**Interfaces:**
- Produces: `interface FlowerHandle { play(): void; destroy(): void }`; `mountFlower(host: HTMLElement, opts: { flower: FlowerId; zone?: HTMLElement }): Promise<FlowerHandle>`. Canvas inside `host` has `aria-hidden="true"`, `data-live`, and `touch-action: pan-y`. Pointer events are listened for on `zone` (default `host`), ignoring targets inside `a, button`. The flower takes a canvas lease like every other canvas.
- Consumes: `loadFlower`, `buildScene`, `PORTFOLIO_PALETTE` (Task 13); `requestCanvas` (Task 7); `prefersReducedMotion`, `isCoarsePointer` (Task 4); `site.contact`.

- [ ] **Step 1: Write failing tests.** Flower: `canvas becomes non-blank after bloom` (sample pixels); `with reduced motion the canvas is painted bloomed immediately`; `canvas touch-action is pan-y and aria-hidden is true`; `bloom starts only when the host scrolls into view`; `animation loop pauses when off screen`; `resizing mid-bloom keeps a painted canvas with the same aspect ratio`; `clicking a link inside the zone does not trigger a gust`; `no console errors`. Contact: `email href starts with mailto:` and `phone href starts with tel:`; `LinkedIn link has a placeholder url`; `contact contains no img and no form`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/flowers.spec.ts tests/e2e/about-contact.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Port draw loop, cursor physics, wind gust spring, shed petals, and dust from `script.js` into an instance with its own state. Size via `ResizeObserver`; DPR capped at 2; reduced dust on coarse pointers; wait for JetBrains Mono before measuring; bloom once on first view. Contact: large typographic layout, drawn-underline links, `TechTitle` heading, flower beside the details.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: ascii flower renderer and contact`.

### Task 15: Pill Nav, cursor, magnetic links, grain

**Files:** Create `src/components/react/PillNavBar.tsx`, `src/scripts/cursor.ts`, `tests/e2e/nav.spec.ts`. Modify `global.css`.

**Interfaces:** Produces `PillNavBar({ links: { label: string; href: string }[] })` (default export; vendored `PillNav`; hash links call `window.__smoothScroll.scrollTo`; active link follows the visible section; hides on scroll down and returns on scroll up; colors follow `body[data-theme]`; built-in mobile menu). `initCursor(): void` (soft pink follower, shows "view" over `[data-viewer-id]` and gallery canvases; no-op on coarse pointer or reduced motion). `initMagnetic(): void` for `[data-magnetic]`. Grain overlay is a CSS class that can be disabled. Consumes `navLinks` (Task 3).

- [ ] **Step 1: Write failing tests:** `every nav link scrolls to its section`; `active link follows scroll`; `nav hides after scrolling down and returns after scrolling up`; `nav text contrast >= 4.5 on both dark and light theme`; `nav is keyboard operable and the mobile menu opens and closes at 390×844`; `with a coarse pointer no cursor element exists`; `with reduced motion no cursor element exists`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/nav.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Replace the Task 3 nav stub.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: pill nav, cursor, magnetic links`.

### Task 16: Accessibility and performance audit

**Files:** Create `tests/e2e/audit.spec.ts`.

- [ ] **Step 1: Write failing tests** at desktop and mobile viewports: `axe reports no serious or critical violations` after scrolling through all sections; `every img has non-empty alt`; `no image response over 1 MB during initial page load before the viewer opens`; `no fullSrc request before the viewer opens`; `keyboard Tab reaches nav links and every viewer trigger in order`; `focus is visible on interactive elements`; `console has no errors across a full scroll`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/audit.spec.ts`. Expected: FAIL for any real issue.
- [ ] **Step 3: Fix** whatever it finds: contrast, labels, image sizes, tab order, texture sizes.
- [ ] **Step 4: Run.** Expected: PASS. Then run the manual frame-rate check on desktop and a mid-range phone; if any canvas stutters, lower its pixel ratio, density, or frame rate and note the change in `reactbits-vetting.md`.
- [ ] **Step 5: Commit** `fix: accessibility and performance`.

### Task 17: GitHub Pages deployment

**Files:** Modify `astro.config.mjs`. Create `.github/workflows/deploy.yml`, `tests/unit/deploy.test.ts`.

- [ ] **Step 1: Write failing test:** `deploy.yml` parses as YAML with a build job using `withastro/action` and a deploy job using `actions/deploy-pages`; built `dist/` has no root-absolute `src="/` or `href="/` URLs that ignore the base path.
- [ ] **Step 2: Run** `npx vitest run tests/unit/deploy.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** `site` and `base` as clearly marked placeholders (`https://USERNAME.github.io`, `/REPO_NAME`); every internal URL built from `import.meta.env.BASE_URL`; workflow triggers on push to `main`.
- [ ] **Step 4: Run** the unit test, `npm run build`, and the full e2e suite. Expected: PASS.
- [ ] **Step 5: Commit** `chore: github pages deployment`. Then replace the placeholders with the real username and repo name.
