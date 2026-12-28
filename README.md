# TAKSH 2027 — E-Summit Web Platform

> **Ancient Roots. Future Founders.**  
> **Event:** TAKSH 2027 · 29 January 2027 · Newton School of Technology (NST), Pune  
> **Organiser:** Shark Sphere

An editorial, scroll-driven E-Summit website built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, **Three.js / React Three Fiber**, **GSAP**, and **Lenis**.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Architecture & Key Files](#architecture--key-files)
- [Documentation](#documentation)
- [Code Quality & Developer Notes](#code-quality--developer-notes)
- [Deployment](#deployment)

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | [Next.js 16](https://nextjs.org) (App Router, Turbopack, `cacheComponents`, `partialPrefetching`) |
| **UI Library** | [React 19](https://react.dev) |
| **Language** | TypeScript 5 (`strict: true`) |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com) via `@tailwindcss/turbopack` |
| **3D / WebGL** | Three.js, `@react-three/fiber`, `@react-three/drei`, Draco decoder (`public/draco/`) |
| **Animation & Scroll** | GSAP, Lenis smooth scroll |
| **Icons** | `lucide-react` |
| **Linting** | ESLint 10 (`eslint-config-next/core-web-vitals`, `eslint-config-next/typescript`) |

---

## Getting Started

### Prerequisites

- **Node.js** `20.x` or later
- **npm** (or `pnpm` / `yarn` / `bun`)

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server with Turbopack |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Serves the production build locally |
| `npm run lint` | Runs ESLint across the repository |

---

## Project Structure

```text
.
├── app/
│   ├── layout.tsx              # Root layout, fonts, and global metadata
│   ├── globals.css             # Tailwind v4 imports & TAKSH 2027 design tokens
│   ├── page.tsx                # Main landing experience
│   └── events/[id]/            # Dynamic event detail routes
├── components/
│   ├── AncientHeroBackdrop.tsx # Hero atmospheric backdrop
│   ├── ColdAtmosphere.tsx      # Ambient snow/mist layer
│   ├── ColdMarqueeTicker.tsx   # Scrolling marquee ticker
│   ├── CompetitionModal.tsx    # Competition details modal
│   ├── FaqAccordion.tsx        # Collapsible FAQ section
│   ├── ManifestoFullscreen.tsx # Fullscreen manifesto experience
│   ├── ManifestoScreen.tsx     # Manifesto section component
│   ├── Navbar.tsx              # Top navigation bar
│   ├── OutlineGlbViewer.tsx    # GLB outline 3D viewer
│   ├── RegistrationModal.tsx   # Event registration modal
│   ├── SevenSlabPillar.tsx     # Interactive 7-slab architectural pillar
│   ├── SmoothScroll.tsx        # Lenis smooth-scroll provider
│   ├── TakshFooter.tsx         # Site footer
│   ├── TakshashilaGlbCanvas.tsx# React Three Fiber GLB scene canvas
│   ├── VoxelHeritageLayer.tsx  # Voxel heritage visual layer
│   └── VoxelSky.tsx            # Voxel sky background
├── lib/
│   └── taksh-data.ts           # Structured event, speaker, FAQ, and summit data
├── public/
│   ├── draco/                  # Draco WASM/JS decoders for 3D meshes
│   ├── hero-layers/            # Layered hero visual assets
│   ├── hero-voxel/             # Hero voxel assets
│   ├── logo/                   # Brand marks & vector logos
│   ├── models/                 # Production GLB 3D models
│   ├── posters/                # Event posters
│   ├── speakers/               # Speaker portraits
│   ├── textures/               # Surface textures
│   └── TAKSH_WEB_DESIGN_KIT/   # Web design kit assets
├── assets/
│   ├── README.md               # Asset pipeline & export documentation
│   ├── blender/                # Source Blender files
│   ├── exports/                # Exported assets
│   ├── models/                 # Working 3D models
│   ├── prompts/                # Generation prompts & references
│   ├── renders/                # Rendered stills
│   └── textures/               # Source textures
├── design.md                   # Complete design system & color tokens
├── docs.md                     # Creative universe & narrative blueprint
├── AGENTS.md                   # Next.js 16 agent/developer rules
├── eslint.config.mjs           # ESLint configuration
├── next.config.ts              # Next.js configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies and scripts
```

---

## Architecture & Key Files

- **Data Layer (`lib/taksh-data.ts`):** Centralized typed content for summit tracks, events, speakers, and FAQs. Update copy and schedules here first.
- **Design Tokens (`app/globals.css`):** CSS custom properties defining the *Cold Storybook Indian Folklore* palette (`--frost-sky`, `--frost-paper`, `--glacier-mist`, `--deep-indigo`, `--berry`, etc.).
- **3D & Performance:** Draco decoders are served locally from `public/draco/` and excluded from ESLint checks in `eslint.config.mjs`. Keep heavy GLB models optimized before placing them in `public/models/`.
- **Dynamic Routes (`app/events/[id]/`):** Individual event pages rendered via the Next.js App Router.

---

## Documentation

- [`design.md`](./design.md) — Design philosophy, color palette, typography, and visual guidelines.
- [`docs.md`](./docs.md) — Full creative universe, chapter breakdown, and website journey.
- [`assets/README.md`](./assets/README.md) — Blender/3D source assets and export notes.
- [`AGENTS.md`](./AGENTS.md) — Next.js 16 conventions notice (check `node_modules/next/dist/docs/` before modifying framework APIs).

---

## Code Quality & Developer Notes

1. **Before opening a PR:** Run `npm run lint` and verify `npm run build` succeeds without errors.
2. **TypeScript:** Strict mode is enabled (`"strict": true` in `tsconfig.json`). Use the `@/*` path alias for root-relative imports.
3. **Next.js 16 Conventions:** This project uses Next.js `16.5.3` with `cacheComponents` and `partialPrefetching` enabled in `next.config.ts`. Consult `node_modules/next/dist/docs/` when working with newer App Router APIs.
4. **Formatting:** Keep components focused, typed, and consistently formatted (2-space indentation, clean imports, no unused code).

---

## Deployment

Build and start in production mode:

```bash
npm run build
npm run start
```

Or deploy directly to [Vercel](https://vercel.com), which natively supports Next.js 16 App Router and Turbopack.
