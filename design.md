# TAKSH 2027 — Design System (`design.md`)

> **Tagline:** *Ancient Roots. Future Founders.*  
> **Event:** TAKSH 2027 · 29 January 2027 · Newton School of Technology (NST), Pune  
> **Organiser:** Shark Sphere  
> **Aesthetic Direction:** **Cold Storybook Indian Folklore** — dreamy frost-blue Himalayan atmosphere, flat-colour 2.5D Indian architectural illustrations, delicate paper grain, gentle falling snow, and restrained berry-crimson focal accents.

---

## 1. Core Creative Philosophy

The current website moves completely away from dark sci-fi dashboards, chrome/metallic 3D scenes, and generic AI glassmorphism. Instead, it treats the E-Summit like an **animated contemporary Indian storybook poster**:

1. **Cold Atmosphere, Human Craft:** Cool frost skies (`#E7EFF6` → `#9DC2E4` → `#4A65AD` → `#1B2A5A`), translucent spirit-bird mist ribbons, soft blush peak highlights, and gentle falling snow create wonder without neon or cyberpunk clutter.
2. **Subtle, Recognisable Indian Identity:** Expressed through flat-colour illustrated architecture (cold-blue Rajasthani chhatri dome), a layered ink-outlined lotus, and custom folklore emblems (crane-arrow, lotus-crown piece, conch-plume flourish) rather than heavy religious ornament or technical clichés.
3. **Design-First Editorial Hierarchy:** Generous breathing room, crisp hairline dividers, high-contrast ink typography, and calm light/dark band alternation keep actual E-Summit details effortless to read.
4. **Minimal Focal Warmth:** A single muted **Berry-Crimson (`#963541`)** accent is reserved exclusively for primary CTAs, the lotus heart, and tiny emblem cores—echoing the focal red spark against a cool winter landscape.

---

## 2. Colour Palette

Defined in [globals.css](file:///Users/abhimanraj/taksh-esummit/app/globals.css) and mirrored directly inside the Blender 2.5D illustration materials.

### 2.1 Core Tokens

| CSS Variable | Hex | Role & Usage |
| :--- | :--- | :--- |
| `--frost-sky` | `#E7EFF6` | Top of the hero sky gradient, airy highlights |
| `--frost-paper` | `#EFF4F9` | Primary light editorial canvas (`#story`, scrolled navbar surface, `body`) |
| `--glacier-mist` | `#D6E5F2` | Secondary light bands (`#experiences`, `#agenda` base `#DCE8F4`, track toggle well) |
| `--glacier-blue` | `#9DC2E4` | Soft sky mid-tone, borders on light/dark cards, mist halo discs |
| `--cerulean` | `#7DA8D4` | Chhatri columns/eaves, distant mountain mid-layer |
| `--periwinkle` | `#5B7FC2` | Subtle hairline dividers, secondary metadata, scrollbar thumb |
| `--twilight` | `#263B7A` | Hero eyebrow & italic subtitle, body copy on light frost paper, dark band top gradient |
| `--deep-indigo` | `#1B2A5A` | Primary display ink on light surfaces, ink outlines on lotus, dark band base |
| `--snow` | `#F6F9FC` | Primary text on twilight bands, lotus inner petals, frost branches, snowflakes |
| `--blush` | `#E8D4D8` | Delicate atmospheric glow behind the distant hero peak (never used as UI fill) |
| `--berry` | `#963541` | Primary CTA buttons (`Register`, `Register now`), lotus center petal, emblem cores, agenda step numbers |

### 2.2 Surface Gradients

- **Hero Sky (`#hero`):** `linear-gradient(180deg, #EBF2F8 0%, #D2E3F3 34%, #8EB6DF 68%, #4A65AD 100%)` with a seamless bottom mist fade into `#EFF4F9`.
- **Competitions Band (`#competitions`):** `linear-gradient(180deg, #2E4A8C 0%, #1B2A5A 100%)`.
- **Closing Footer (`<footer>`):** `linear-gradient(180deg, #4A65AD 0%, #1B2A5A 100%)`.

### 2.3 Light/Dark Section Rhythm

| Section | Surface | Primary Ink |
| :--- | :--- | :--- |
| Hero (`#hero`) | Cold Frost Sky → Periwinkle | Deep Indigo (`#1B2A5A`) |
| Story & Film (`#story`) | Frost Paper (`#EFF4F9` + `.frost-grain`) | Deep Indigo (`#1B2A5A`) |
| Experiences (`#experiences`) | Glacier Mist (`#DCE8F4` + `.frost-grain`) | Deep Indigo (`#1B2A5A`) |
| Competitions (`#competitions`) | Twilight Periwinkle Gradient | Snow White (`#F6F9FC`) |
| Startup Ecosystem & Foundry (`#ecosystem`) | Snow Paper (`#F6F9FC` + `.frost-grain`) | Deep Indigo (`#1B2A5A`) |
| Speakers & Agenda (`#agenda`) | Glacier Mist (`#DCE8F4` + `.frost-grain`) | Deep Indigo (`#1B2A5A`) |
| Closing Invitation (`<footer>`) | Periwinkle → Deep Indigo Gradient | Snow White (`#F6F9FC`) |

### 2.4 Strict Anti-Patterns (Avoid)

- No black/obsidian sci-fi backgrounds or glowing technical grids.
- No chrome, plastic 3D shading, metallic orbs, or artificial neon bloom.
- No generic purple-pink SaaS gradients or heavy glassmorphic cards.
- No decorative `ARTF.01` asset labels, fake telemetry, or public references to Blender tooling.
- No unconfirmed timings, fabricated speaker names, or AI-generated stock imagery.

---

## 3. Typography System

Loaded via `next/font/google` in [layout.tsx](file:///Users/abhimanraj/taksh-esummit/app/layout.tsx) and mapped to Tailwind v4 theme variables in [globals.css](file:///Users/abhimanraj/taksh-esummit/app/globals.css).

| Role | Font Family | Weights / Styles | Usage |
| :--- | :--- | :--- | :--- |
| **Display (`--font-display`)** | `Syne` | `600`, `700`, `800` | `TAKSH` wordmark, section headings, competition titles, KPI numbers |
| **Editorial (`--font-editorial`)** | `Instrument Serif` | `400` (`normal`, `italic`) | Tagline (*Ancient Roots. Future Founders.*), accent words (*ideas.*), competition taglines, film title (*The Next Yuga*) |
| **Body & UI (`--font-sans`)** | `Plus Jakarta Sans` | `400`, `500`, `600`, `700` | Paragraphs, navigation links, buttons, descriptions |
| **Mono (`--font-mono`)** | `JetBrains Mono` | `400`, `500` | Date/venue eyebrow, session durations, track space labels, agenda indices (`01`–`07`) |

### 3.1 Scale & Hierarchy

- **Hero `h1` (`TAKSH`):** `text-[3.8rem] sm:text-[6.8rem] xl:text-[8.25rem]`, `font-extrabold`, `tracking-[-0.045em]`, `leading-[0.86]`.
- **Section `h2`:** `text-3xl sm:text-5xl`, `font-extrabold`, `tracking-[-0.03em]`.
- **Closing `h2`:** `text-5xl sm:text-7xl`, `font-extrabold`, `tracking-[-0.04em]`, `leading-[0.92]`.
- **Item `h3`:** `text-xl sm:text-3xl`, `font-extrabold`.
- **Editorial Italic Accent:** `text-xl sm:text-4xl`, `font-normal italic`.
- **Eyebrow / Mono Meta:** `10px–11px`, `uppercase`, `tracking-[0.14em–0.22em]`.

---

## 4. Textures, Atmosphere & Motion Language

### 4.1 Textures
- **`.frost-grain`:** Subtle `16px × 16px` dot-grain overlay (`rgba(27, 42, 90, 0.065)`) giving flat pastel sections a soft risograph/storybook paper feel.
- **`.frost-grain-light`:** Light `18px × 18px` grain variant (`rgba(246, 249, 252, 0.09)`) available for twilight bands.

### 4.2 Motion Principles
- **Smooth Scrolling:** `Lenis` (`duration: 1.2`, `smoothWheel: true`), disabled automatically when `prefers-reduced-motion: reduce` is active.
- **Snowfall (`SnowMistCanvas.tsx`):** Lightweight HTML5 `<canvas>` rendering slow-drifting circular snow particles (`alpha: 0.35–0.9`) over `#hero`, `#competitions`, and `<footer>`. Freezes gracefully under reduced motion.
- **Gentle Drift (`.animate-gentle-drift`):** `7s ease-in-out infinite` vertical float (`-8px`) on the hero chhatri dome.
- **Mist Ribbon Flow (`.animate-ribbon`):** `9s ease-in-out infinite` `stroke-dashoffset` drift along the spirit bird's dashed trail.
- **Interactive Transitions:** Subtle colour/background transitions on pill buttons (`rounded-full`) and the `Listen` / `Build` / `Learn` parallel track switcher.

### 4.3 Accessibility & Reduced Motion
- `section[id]` uses `scroll-margin-top: 72px` to clear the fixed navbar on anchor jumps.
- `@media (prefers-reduced-motion: reduce)` disables `animate-gentle-drift`, `animate-ribbon`, smooth scroll, and Lenis/snow movement.
- Semantic button labels and `aria-label` attributes on video play/pause and mute controls.

---

## 5. Illustrated Asset System

### 5.1 Blender 2.5D Orthographic Assets (`public/folklore/`)
Rendered with pure flat Emission shaders (no specular plastic or chrome), orthographic cameras, and transparent RGBA backgrounds:

| File | Source `.blend` | Usage & Visual Role |
| :--- | :--- | :--- |
| [chhatri-frost.png](file:///Users/abhimanraj/taksh-esummit/public/folklore/chhatri-frost.png) | [cold_chhatri_frost.blend](file:///Users/abhimanraj/taksh-esummit/assets/blender/cold_chhatri_frost.blend) | Hero right-side focal illustration: cold-blue ribbed Indian chhatri/jharokha dome with translucent mist halo. |
| [lotus-bloom-cold.png](file:///Users/abhimanraj/taksh-esummit/public/folklore/lotus-bloom-cold.png) | [cold_lotus_bloom.blend](file:///Users/abhimanraj/taksh-esummit/assets/blender/cold_lotus_bloom.blend) | `#story` section focal illustration: Snow White, Glacier, Periwinkle, and Berry-Crimson lotus with Deep Indigo ink outlines. |

### 5.2 Custom SVG Atmosphere & Emblems (`components/folklore/FrostArtwork.tsx`)
- **`MountainBackdrop`:** 3 layered Himalayan mountain silhouettes with a soft `#E8D4D8` blush snow crest and deep `#1B2A5A` foreground drift.
- **`SpiritBirdRibbon`:** Translucent soaring spirit bird with sweeping curved wings, glowing eye, shooting star sparkle, and flowing animated mist trails.
- **`FrostBranches`:** Symmetrical white/mist botanical corner silhouettes framing the bottom-left and bottom-right edges of the hero.
- **`FolkloreEventEmblem`:** Three matching circular emblems for the competitions band:
  - `ventureforge` — Ascending crane/arrow emerging from a lotus crest.
  - `casex` — Crowned lotus-chaturanga piece silhouette.
  - `brandstorm` — Conch/peacock-plume soundwave flourish.

### 5.3 Film Integration
- **`/video/taksh-manifesto.mp4`** (transcoded for web delivery from `assets/video/YAANTRIX_1.0_The_Next_Yuga.mp4`) plays inside a rounded `16:9` frame in `#story` with IntersectionObserver autoplay/pause (muted by default), soft bottom twilight gradient vignette, *The Next Yuga* italic label, and Play/Pause + Mute toggles.
- *Pre-launch note:* Replace/re-title visible source `YAANTRIX` brand frames before public release so the entire film carries **TAKSH 2027** branding.

---

## 6. Page & Component Architecture

| Section / Element | Key Layout Pattern |
| :--- | :--- |
| **Navbar** ([Navbar.tsx](file:///Users/abhimanraj/taksh-esummit/components/Navbar.tsx)) | Fixed `72px` header; transparent over hero sky → `#EFF4F9/92` + `backdrop-blur-md` on scroll. Left: `TAKSH 2027`. Center: `Story`, `Experiences`, `Competitions`, `Ecosystem`, `Agenda`. Right: Berry-Crimson pill `Register ↗`. |
| **Hero (`#hero`)** | Full-viewport cold-blue sky gradient, layered peaks, spirit bird, frost branches, snowfall. 12-col split: 7-col typography + dual pill CTAs (`Register now ↗`, `Explore TAKSH ↓`), 5-col floating `chhatri-frost.png`. |
| **Story & Film (`#story`)** | `max-w-[1280px]` centered container. 5-col `lotus-bloom-cold.png` + 7-col manifesto & 4-col proposed KPI strip (`1,000+`, `20–25`, `3`, `₹2 Lakh`), followed by the full-width `16:9` film player. |
| **Experiences (`#experiences`)** | 2-col hairline-topped Main Stage row (*Celebrity Founder Keynote*, *Founder Rapid Fire + Panel*) + single rounded white switcher card with pill tabs (`Listen` / `Build` / `Learn`). |
| **Competitions (`#competitions`)** | Full-bleed twilight snowfall band. Header with `₹2,00,000` proposed prize pool + 3 hairline-divided 12-col rows (`2`-col emblem, `6`-col copy, `4`-col prize & `Rules` / `Register →` pills). |
| **Startup Ecosystem (`#ecosystem`)** | 12-col split: 5-col summary + dual CTAs (`Apply as Startup` vs `Attendee Pass`); 7-col hairline-divided list (`Investor Arena`, `Startup Dealroom`, `Emerging Ventures Showcase`, `Mentor Hours`) + `Startup Foundry · 6-Month Mentorship` 2×2 grid. |
| **Speakers & Agenda (`#agenda`)** | 12-col split: 5-col Speakers list (`To be announced`) + 7-col numbered Summit Agenda (`01`–`07`, `29 January 2027 · NST Pune`). |
| **Footer** | Twilight periwinkle-to-indigo sky with snowfall & spirit bird, closing `India's future. Your move.` heading, Berry-Crimson `Register for TAKSH ↗` pill, and single-line venue/organiser strip (`Organised by Shark Sphere`). |
| **Modals** | [RegistrationModal.tsx](file:///Users/abhimanraj/taksh-esummit/components/RegistrationModal.tsx) (dual Attendee / Startup flows) and [CompetitionDetailsModal.tsx](file:///Users/abhimanraj/taksh-esummit/components/CompetitionDetailsModal.tsx) (rules & round details). |

---

## 7. Key File Map

- [app/globals.css](file:///Users/abhimanraj/taksh-esummit/app/globals.css) — Palette variables, font theme mapping, `.frost-grain`, keyframes, scrollbar, reduced-motion rules.
- [app/layout.tsx](file:///Users/abhimanraj/taksh-esummit/app/layout.tsx) — Google Fonts setup & SEO metadata.
- [app/page.tsx](file:///Users/abhimanraj/taksh-esummit/app/page.tsx) — Entry route rendering `ColdFolklorePage`.
- [components/folklore/ColdFolklorePage.tsx](file:///Users/abhimanraj/taksh-esummit/components/folklore/ColdFolklorePage.tsx) — Full single-page cold-storybook experience.
- [components/folklore/FrostArtwork.tsx](file:///Users/abhimanraj/taksh-esummit/components/folklore/FrostArtwork.tsx) — Himalayan peaks, spirit bird ribbon, frost branches, and competition emblems.
- [components/folklore/SnowMistCanvas.tsx](file:///Users/abhimanraj/taksh-esummit/components/folklore/SnowMistCanvas.tsx) — Atmospheric snowfall canvas.
- [components/Navbar.tsx](file:///Users/abhimanraj/taksh-esummit/components/Navbar.tsx) — Sticky top navigation bar.
- [lib/taksh-data.ts](file:///Users/abhimanraj/taksh-esummit/lib/taksh-data.ts) — Confirmed event data (copy, proposed targets, competitions, sessions, speakers, agenda).

---

## 8. Content Integrity Notes

- Proposed figures (`1,000+` expected attendees, `20–25` target startups, `₹2 Lakh` / `₹2,00,000` proposed prize pool, `6–8` Investor Arena startups, `10–15` Dealroom startups) are explicitly presented as proposed targets.
- Speaker names remain `To be announced` until confirmed.
- Agenda lists the 7 confirmed programme blocks without unconfirmed clock times.
