# Rhazzel Akemie L. Dueñas — Art Portfolio: Design v2 (ReactBits refactor)

Status: awaiting approval. Nothing is built until this is approved.
Suggested repo location: `docs/superpowers/specs/2026-12-03-rhazzel-portfolio-design-v2.md`
Relationship to v1: this document **replaces** v1 wherever they differ. Anything v1 says that this document does not mention (palette, artwork list, content rules, deployment, accessibility rules) still stands.

## Intent and why

Same as v1: a single-page art portfolio for Rhazzel, built by her partner as a gift, whose only job is to show her 11 pieces off. The partner found a set of ReactBits components he thinks look better than the hand-built effects in v1, and wants the design and plan reworked around them. The look and feel move toward polished 3D and WebGL interaction; the palette and every artwork stay exactly as they were.

## What changes from v1

| Area | v1 | v2 |
|---|---|---|
| Colorized (5) | Staggered gallery wall with drift | **Infinite Spiral** (3D helix) |
| Black and white (3) | One full-screen room per piece | **Flex Carousel** (infinite row), on the blush chapter |
| Self-development (3) | Flat desk row | **Circular Gallery** (curved, draggable) |
| Navigation | Custom minimal fixed nav | **Pill Nav** |
| Hero title | Name in display serif | **Text Pressure** on the word "Portfolio", her full name in the display serif beside it |
| Section titles | Masked line reveals | **Tech Text** on short section titles |
| Home background | Pink Carnation ASCII flower | **Pixel Snow** (see Flowers) |
| Stack | Astro + plain CSS + GSAP + Lenis | Same, plus **React islands** for the ReactBits components |
| Opening a piece | Lightbox | Shared **viewer**: click any card to see the whole piece plus its description |

## Goals

- Every piece is shown at its **original ratio, uncropped**, on its gallery card, and clicking it opens the whole piece at full quality with its description.
- Every ReactBits component the partner chose is used, in the role he gave it.
- The page stays smooth: one heavy effect live at a time, nothing loaded before it is needed.
- Palette exactly as v1 (`#241a22`, `#372d36`, `#e5a9bf`, `#fddddd`), including the open check on the blush hex.
- Content stays visible with JavaScript off and with reduced motion on.

## Non-goals

Same as v1 (no CMS, blog, form, analytics, e-commerce, photo of Rhazzel).

## Anti-goals (a failure even if it technically works)

- Cropping or stretching any artwork on a gallery card.
- The same piece visible twice at the same moment (a looping row filling empty space with copies).
- Tilted or curved text on the self-development pieces when someone is trying to read them.
- A gallery or effect that traps the visitor's scroll.
- Several WebGL effects running at once, or a page that stutters on a mid-range phone.
- Shipping multi-megabyte originals to every visitor.
- Effects with no purpose. Every effect must guide the eye, set a mood, or reward interaction.

## Constraints

- Astro with React integration (`@astrojs/react`). The builder still reads the existing scaffold and `AGENTS.md` first and follows them.
- ReactBits components are installed as source code into the repo (the shadcn install), so they can be edited. Use the **JavaScript or TypeScript with plain CSS variants** where offered, not Tailwind, unless the scaffold already uses Tailwind.
- Self-hosted fonts only; no requests to Google Fonts or other CDNs at runtime.
- GitHub Pages via GitHub Actions, as in v1.
- Check the ReactBits repository's license terms before shipping; a free personal site should be fine, but verify.

## Approaches

**Stack.**
- A. Keep v1's hand-built stack and re-create these effects by hand. Rejected: re-creating a 3D helix and glass-edged carousel is far more work than adapting existing components, and the result would be worse.
- **B. Astro + React islands for the ReactBits components, GSAP + Lenis for page choreography (recommended and chosen by the partner going ahead).** Small React footprint, each component loads only near the viewport, existing GSAP/Lenis/lightbox work stays.
- C. Rebuild the whole page as a React app. Rejected: adds weight and rework for no visual gain on a static site.

**Gallery card ratio.**
- Fixed shape cards (crop or stretch): rejected, breaks the core rule.
- **Original ratio on the card (chosen by the partner)**, with a letterbox on a plum card as the fallback if a component cannot be adapted.

## Component map and behavior

**Pill Nav (navigation).** Replaces the v1 nav. Links: Home, About, Works, Self-dev, Contact, as in-page anchors that use Lenis `scrollTo` (not router links). Palette colors from tokens. Keep from v1: hides on scroll down and returns on scroll up, and its colors flip with `body[data-theme]` between plum and blush. Use its built-in mobile menu. The thin scroll-progress line is optional.

**Home.** Plum-deep. Pixel Snow behind everything, flakes in pink and blush. **Text Pressure** renders "Portfolio" large and reacts to the cursor. Her full name `Rhazzel Akemie L. Dueñas` stays as the real page heading in the display serif, readable on top. Tagline and short welcome as in v1. Hint line adapts: "move your cursor through the snow". Scroll cue. The v1 intro (name drawn by a pink line, arch wipe) is kept but may be shortened.

**About.** Unchanged from v1 (text only, typographic skills list, palette shapes). Section title uses **Tech Text**. Pixel Snow does not continue here.

**Colorized: Infinite Spiral.** Five cards on one helix, so each piece appears once per turn. Each card keeps its piece's ratio (four portrait 3:4, one landscape 4:3). Hover or focus lifts the card; click opens the viewer. Background plum-deep with a pink glow. Scroll must pass through the component, not be captured by it.

**Black and white: Flex Carousel.** Blush chapter background, text in `--plum-deep`. Three pieces in one row at equal height, each at its true width (landscape, portrait, square). The v1 plum-to-blush flip and the reverse flip back are kept. If the infinite loop would show a copy of a piece while the original is still on screen, run the carousel in non-looping (edge-clamped) mode instead.

**Self-development: Circular Gallery.** `--plum` background. Three pieces in the order: introduction poster, business card, conflict management poster. Cards at their real ratio, so the 2:5 poster keeps its full height and does not shrink to match the others. **Changed rule from v1:** v1 said these pieces must never be tilted. A curved gallery bends them while moving, so the rule becomes: the **centered, resting piece is flat and straight**, and curvature applies only to neighbors and while dragging. Anything meant to be read opens in the viewer, which is always flat. Each piece has a short caption (draft copy).

**Contact.** As v1: `mailto:` and `tel:` placeholders, large type, drawn-underline links, no form. Title in Tech Text. Carnation Bouquet ASCII flower stays here (see Flowers).

**Viewer (replaces the lightbox).** One shared component for all three galleries. Opens on click or Enter from any card. Shows the whole piece at full quality, plus title, year, medium and description. Arrows and swipe move within the same group. Esc closes, focus is trapped and returned to the card that opened it. Self-development pieces open in read mode with zoom and pan. The full-size image loads only on open. Description text is real page text, never drawn inside a canvas.

**Text effects.** Text Pressure on the hero word only. Tech Text on short section titles only. Both keep the real text in the DOM (visually replaced or enhanced, not removed) for screen readers and for reduced motion.

**Fonts.** Text Pressure needs a variable font with weight and width axes and a working `ñ`. The builder picks and self-hosts one. The display serif for the name and body copy stays as in v1.

## Flowers (needs the partner's answer)

Pixel Snow replaces the Pink Carnation on Home. **Proposal, not yet confirmed:** keep the Carnation Bouquet on Contact only, where it blooms once on scroll-in and then idles, and drop the Pink Carnation. The flower engine port from v1 stays, but ships one flower instead of two. If the partner wants the Pink Carnation kept somewhere, it should not share a screen with Pixel Snow.

## Performance rules

1. **One heavy effect at a time.** Each WebGL component mounts when its section nears the viewport and unmounts (not just hides) when it leaves. Browsers allow only a limited number of WebGL canvases, fewer on phones.
2. **Pixel Snow on Home only,** paused off screen. On touch devices it runs at reduced density; with reduced motion it becomes a static plum-to-pink gradient.
3. **Right-sized gallery images.** Gallery cards use optimized copies, longest side about 1200 to 1600 px (WebP or AVIF). The full-resolution version loads only when the viewer opens. The 2.7 MB business card never goes to a gallery.
4. **Code splitting.** Each island loads on `client:visible` (or equivalent) so first paint stays light. GSAP and React load once.
5. **Cap the pixel ratio** at 1.5 to 2 for WebGL canvases.
6. **Hand scroll back.** Draggable galleries must not capture wheel or touch scroll vertically; Lenis and the components must be tested together.
7. **Budget:** 60 fps on desktop, steady 30 or better on a mid-range phone, tested with a real device.
8. **Fallbacks.** Reduced motion or no WebGL: each gallery becomes a plain, readable set of figures at original ratio, still opening the viewer. No JavaScript: the same figures are present in the page HTML, so all 11 pieces and their text are visible.

## Constraints carried over unchanged from v1

Content is DRAFT copy with no unverifiable claims; contact details are placeholders; every section is at least `100svh`; alt text on every piece; contrast checked on every background; `site` and `base` placeholders for GitHub Pages; originals in `src/assets/artworks/` are never modified.

## What changes in the plan

- **Task 1:** add React integration and the new dependencies. Add a short **component vetting spike** at the very start: install each ReactBits component, feed it the real artwork ratios, and confirm cropping, scroll behavior, and frame rate before building on it. Results can change the fallback choices above.
- **Tasks 5 to 8 (lightbox, wall, rooms, desk):** become the shared viewer plus Infinite Spiral, Flex Carousel and Circular Gallery adaptations. Ratio-preservation tests stay; the "no rotation in computed transform" test becomes "resting piece is flat".
- **Tasks 9 and 10 (flowers):** reduced to the Carnation Bouquet on Contact (pending the flower answer).
- **Task 11 (hero):** rebuilt around Pixel Snow, Text Pressure and the name.
- **Task 14 (nav):** replaced by Pill Nav integration.
- **Task 15:** audit adds a WebGL frame-rate check and a "one canvas at a time" check.

## Calls made by the designer (please check these)

- React islands approach, JS/CSS component variants.
- Text Pressure on "Portfolio" with her name as a separate serif line; Tech Text on section titles only.
- Pixel Snow on Home only; Carnation Bouquet kept on Contact; Pink Carnation dropped.
- Curved gallery allowed, but the resting piece is flat; this relaxes v1's "never tilted" rule.
- Non-looping carousel mode if the loop would duplicate a piece on screen.
- Letterbox-on-plum as the fallback if a component cannot show original ratios.
- Image sizes for gallery textures (about 1200 to 1600 px) and the performance budget.

## Left to the builder

- Choice of variable font for Text Pressure.
- Exact card sizes, spacing, and spiral, carousel and gallery tuning values.
- How to adapt each component to per-piece ratios.
- Which of AVIF or WebP, texture sizes, and mobile density settings.
- Verifying contrast, scroll behavior with Lenis, and frame rate, and fixing issues found.
- Anything the component vetting spike turns up.

## Notes from the builder read-through

I read this as the builder would and noted what I could not answer from the conversation: whether each component can take per-piece ratios (settled by the spike, with the letterbox fallback decided here), whether the carousel loops (decided above), and whether the Pink Carnation stays (the one open question for the partner).
