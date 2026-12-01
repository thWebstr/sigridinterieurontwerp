# STUDIO SIGRID interieurontwerp — Design Guide

Design system & UI reference for the **STUDIO SIGRID interieurontwerp** homepage ([`index.html`](index.html), [`styles.css`](styles.css), [`script.js`](script.js)).

---

## 1. Brand & Aesthetic Direction

- **Personality**: Warm, architectural, airy, and approachable — avoiding dense magazine-style layouts in favor of generous whitespace and calm editorial rhythm.
- **Logo DNA**: Derived from [`images/sigrid_logo.webp`](images/sigrid_logo.webp), which pairs rounded, open geometric letterforms with subtle structural breaks. This translates into:
  - Asymmetric diagonal corner radii (`--radius-arch`, `--radius-btn`) that flip on hover.
  - Subtle hairline "breaks" (`.arch-box::after`) along card top edges.
  - Light-to-medium display font weights (`400` / `500`) that complement the delicate strokes of the wordmark.
- **No eyebrow labels**: Sections and cards go straight to clean headings without uppercase kicker tags.

---

## 2. Color Palette

All color tokens are defined in `:root` inside [`styles.css`](styles.css):

| Token | Hex | Usage |
|---|---|---|
| `--bg-page` | `#faf8f5` | Warm off-white page canvas |
| `--bg-surface` | `#f2ece4` | Alternating section surface & subtle fills |
| `--bg-card` | `#ffffff` | Cards, accordion items, form inputs |
| `--bg-dark` | `#1f1916` | Hero fallback, dark overlays, footer |
| `--ink-primary` | `#2b221d` | Primary headings & body text |
| `--ink-secondary` | `#5d473a` | Emphasized title spans & secondary ink |
| `--ink-muted` | `#6c5b51` | Supporting copy, descriptions, captions |
| `--ink-inverse` | `#faf8f5` | Text over dark backgrounds & hero imagery |
| `--accent` | `#5d473a` | Primary CTAs, active borders, step badges |
| `--accent-soft` | `#dfd3c5` | Soft highlights & hover/focus accents |
| `--accent-hover` | `#46342a` | Primary button hover state |
| `--border-subtle` | `#e2dad0` | Default card & divider borders |
| `--border-strong` | `#c8bcb0` | Stronger structural dividers & controls |

---

## 3. Typography

Loaded via Google Fonts in [`index.html`](index.html):

- **Display / Headings / Buttons** (`--font-display`): `"Outfit", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif` (weights `300, 400, 500, 600`)
- **Body** (`--font-body`): `"Nunito", "Outfit", system-ui, -apple-system, "Segoe UI", sans-serif` (weights `400, 500, 600, 700`)

### Scale & Weights

| Element | Size | Weight | Notes |
|---|---|---|---|
| Body (`body`) | `1.03rem` | `400` | `line-height: 1.8` |
| `.hero-title` | `clamp(1.75rem, 4.4vw, 3.85rem)` | `400` (`span`: `500`) | `line-height: 1.15`; on `<= 640px`: `clamp(1.6rem, 6.2vw, 1.95rem)` |
| `.hero-lead` | `clamp(1rem, 1.35vw, 1.12rem)` | `400` | Hidden on mobile (`<= 640px`) so hero photography stays visible |
| `.section-title` | `clamp(1.65rem, 3.3vw, 2.85rem)` | `400` (`span`: `500`) | `line-height: 1.18`, `letter-spacing: -0.015em` |
| `.section-intro` | `1.06rem` | `400` | `max-width: 62ch`, muted ink |
| `.btn` | `0.9rem` (`0.86rem` in mobile hero) | `500` (`400` in mobile hero) | `letter-spacing: 0.04em` |

### Punctuation Convention

- Major section headings use colons (`:`) rather than em-dashes (`—`), e.g. `Mijn werk: afgeronde & lopende projecten`, `Werkwijze: stap voor stap naar een doordacht plan`, `Over mij: Sigrid Heida`.

---

## 4. Layout & Spacing

- **Container** (`--container-max`): `1260px`
- **Horizontal Gutter** (`--gutter`): `clamp(1.5rem, 4vw, 3rem)`
- **Section Vertical Padding** (`--section-pad`): `clamp(6rem, 11vw, 9.5rem)`
- **Header Height** (`--header-h`): `84px`
- **Overflow Safety**: `overflow-x: clip` on `html`, `main`, `section`, and `footer` prevents horizontal scrollbars caused by off-screen scroll-animation transforms.

---

## 5. Shape & Radius System (Logo-Inspired)

Asymmetric diagonal corners mirror the curved-and-cut geometry of the Studio Sigrid logo:

| Token | Value | Applied To |
|---|---|---|
| `--radius-arch` | `28px 6px 28px 6px` | `.arch-box` cards, accordion items, trust cards |
| `--radius-arch-lg` | `42px 8px 42px 8px` | `.arch-frame` large image frames |
| `--radius-btn` | `22px 4px 22px 4px` | `.btn` default shape |
| `--radius-btn-hover` | `4px 22px 4px 22px` | `.btn` hover shape (diagonal corner flip) |
| Mobile drawer | `36px 0 0 36px` | `.mobile-drawer` left edge |

---

## 6. Key Components & Behavior

### Header & Mobile Drawer
- **Scroll-responsive header**: Transparent over the hero (`.is-over-hero`), transitions to frosted/solid on scroll (`.is-scrolled`), hides on scroll-down past `130px` (`.is-hidden`), reveals on scroll-up, with a top scroll progress bar (`[data-scroll-progress]`).
- **Mobile drawer**: Slides in from the right over `0.68s cubic-bezier(0.16, 1, 0.3, 1)` alongside a fading backdrop (`.mobile-backdrop.is-visible`).

### Hero Carousel
- **Full-bleed Ken Burns slideshow**: 9 project slides cycling every `6500ms` (`--hero-slide-ms`) with alternating `ken-burns-a/b/c` animations.
- **Clean pagination bar** (`.hero-pagination-bar`): Positioned full-width at the bottom of the hero outside `.container`. Dots only (no captions, no prev/next buttons).
- **Mobile hero**: `.hero-lead` is hidden; `.hero-content` keeps generous bottom padding (`clamp(5.25rem, 8.5vw, 7.5rem)`) above the pagination bar; dots scale to `20px × 4px` (`34px` active) and center on a single row.

### Vision Section (`#visie`)
- **Desktop**: Displays the full 3-paragraph `.vision-prose`.
- **Mobile (`<= 640px`)**: Shows a concise `.vision-mobile-summary` plus a `Lees meer over mijn aanpak ↓` toggle (`[data-vision-toggle]`) that smoothly expands `.vision-prose` via `max-height`.

### Werkwijze Accordion (`#werkwijze`)
- 6-step interactive accordion where only one step opens at a time.
- Panels animate smoothly with `max-height` (`0.58s cubic-bezier(0.16, 1, 0.3, 1)`) instead of snapping with `[hidden]`.

### Portfolio & Project Modal (`#portfolio`)
- Category filter buttons (`[data-filter]`) and clickable project cards opening an accessible modal (`[data-modal-backdrop]`) with multi-photo thumbnail switching and original project stories.

---

## 7. Motion & Accessibility

- **Default Transition** (`--transition`): `0.4s cubic-bezier(0.22, 1, 0.36, 1)`
- **Scroll Reveal (`[data-anim]`)**: Driven by `IntersectionObserver` (`threshold: 0.1`, `rootMargin: "0px 0px -40px 0px"`) with `[data-stagger]` assigning `--stagger-i` (`95ms` increments). Variants: `fade-up`, `slide-up`, `slide-left`, `slide-right`, `roll-in`, `zoom-in`.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables Ken Burns, dot progress animations, smooth scrolling, and scroll-reveal transitions while making all `[data-anim]` elements immediately visible.

---

## 8. Responsive Breakpoints

| Breakpoint | Primary Adjustments |
|---|---|
| `<= 1020px` | Single-column grids for vision, process, about, contact, and footer; featured project card spans 1 column |
| `<= 640px` | Single-column trust/contact/form-split grids; compact `.hero-title` & `.hero-actions .btn`; `.hero-lead` hidden; vision summary + expand toggle; centered single-row hero pagination dots; reduced horizontal scroll-anim offsets (`±22px`) |
