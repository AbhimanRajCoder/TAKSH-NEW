# TAKSH 2027 — E-Summit Web Platform

> **Ancient Roots. Future Founders.**  
> **Event:** TAKSH 2027 · 29 January 2027 · Newton School of Technology (NST), Pune  
> **Organiser:** Shark Sphere

An editorial, scroll-driven E-Summit website built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, **Three.js / React Three Fiber**, **GSAP**, and **Lenis**.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Supabase and Admin Setup](#supabase-and-admin-setup)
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

## Supabase and Admin Setup

Events are in Supabase. Admins manage them at `/admin`. Without Supabase values, the site shows the two built-in events and admin login is off.

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL Editor. Run each file in `supabase/migrations` once, in the order of the file names.
3. Copy `.env.example` to `.env.local`. Add the project URL and the publishable key. Add the same values to your hosting provider.
4. In **Authentication > Users**, add a user with an email and a password.
5. In the SQL Editor, give that user admin access:

   ```sql
   insert into public.admins select id from auth.users where email = 'you@example.com';
   ```

6. Build the site again. Then sign in at `/admin`.

A user account alone gives no access. Only users in the `admins` table can change events.

**Posters** are in the `posters` bucket in Supabase Storage. The migrations create the bucket and its rules. Anyone can view a poster. Only admins can upload or delete one. A poster can be PNG, JPG or WebP, 4 MB or smaller. The admin panel deletes the old file when you replace a poster or delete an event.

**Registration** is on Unstop only. Add the Unstop link of each event in the admin panel. Without a link, the event shows "Registration opens soon".

**Sponsors** are in the `SPONSORS` list in `lib/taksh-data.ts`.

To use a local database, start Docker and run `supabase start`.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server with Turbopack |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Serves the production build locally |
| `npm run lint` | Runs ESLint across the repository |
| `npm test` | Runs the event form tests |

---

## Project Structure

```text
.
├── app/
│   ├── layout.tsx              # Root layout, fonts, and global metadata
│   ├── globals.css             # Tailwind v4 imports & TAKSH 2027 design tokens
│   ├── page.tsx                # Loads events for the landing page
│   ├── admin/                  # Admin login, event list and event form
│   ├── events/                 # Event list and event detail routes
│   └── sponsors/               # Sponsors page
├── components/
│   ├── AncientHeroBackdrop.tsx # Hero atmospheric backdrop
│   ├── ColdAtmosphere.tsx      # Ambient snow/mist layer
│   ├── ColdMarqueeTicker.tsx   # Scrolling marquee ticker
│   ├── EventCard.tsx           # Event summary card (landing page and /events)
│   ├── EventPoster.tsx         # Event poster with a fallback
│   ├── FaqAccordion.tsx        # Collapsible FAQ section
│   ├── HomePage.tsx            # Main landing experience
│   ├── ManifestoFullscreen.tsx # Fullscreen manifesto experience
│   ├── ManifestoScreen.tsx     # Manifesto section component
│   ├── Navbar.tsx              # Top navigation bar
│   ├── OutlineGlbViewer.tsx    # GLB outline 3D viewer
│   ├── RegisterLink.tsx        # Unstop registration link
│   ├── SevenSlabPillar.tsx     # Interactive 7-slab architectural pillar
│   ├── SmoothScroll.tsx        # Lenis smooth-scroll provider
│   ├── TakshFooter.tsx         # Site footer
│   ├── TakshashilaGlbCanvas.tsx# React Three Fiber GLB scene canvas
│   ├── VoxelHeritageLayer.tsx  # Voxel heritage visual layer
│   └── VoxelSky.tsx            # Voxel sky background
├── lib/
│   ├── events.ts               # Loads published events from Supabase
│   ├── event-form.ts           # Validates the admin event form
│   ├── supabase-server.ts      # Signed-in client and admin check
│   └── taksh-data.ts           # Speaker, sponsor, FAQ, and summit data
├── supabase/migrations/        # Database tables, access rules and poster storage
├── proxy.ts                    # Refreshes the admin session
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

- **Data Layer (`lib/taksh-data.ts`):** Typed content for speakers, sponsors, and FAQs. Edit events in the admin panel, not here.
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
