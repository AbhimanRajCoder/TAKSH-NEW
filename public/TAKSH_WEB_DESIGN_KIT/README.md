# TAKSH — Website & Design Team Brand Kit

Pure 2D vector (`SVG`), high-resolution `@1x` / `@2x` transparent `PNG`, favicon, and Open Graph assets for **TAKSH** (Rounded Hex Portal Emblem + Chiseled `TAKSH` Wordmark).

## Folder Structure

- `01_emblem_only/` — Standalone Rounded Hex Portal icon (`SVG` + `512px` & `1024px @2x` PNGs) in transparent Peach, White, Black, and all brand background colours.
- `02_full_lockup_horizontal/` — Full horizontal lockup (`Emblem + TAKSH`, `SVG` + `1490px` & `2980px @2x` PNGs) in transparent Peach, White, Black, and colour backgrounds.
- `03_wordmark_only/` — Standalone chiseled `TAKSH` wordmark (`SVG` + `1050px` transparent PNGs).
- `04_favicons/` — Ready-to-deploy favicon & web-app icon packs (`default_emerald_peach/`, `dark_white/`, `light_black/`).
- `05_social_and_og/` — `1200×630` Open Graph / Twitter share banners (`og-image-emerald-1200x630.png`, `og-image-midnight-1200x630.png`).
- `brand-tokens.json` — Exact colour hex codes and SVG viewBox specs for Figma & CSS variables.

## Quick HTML `<head>` Setup

```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:image" content="/og-image-emerald-1200x630.png">
```
