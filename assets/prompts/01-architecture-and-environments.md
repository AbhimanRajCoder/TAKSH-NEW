# **01 — Architecture & Environment Assets (Chapters 01–07)**

Each asset below includes a **Blender Creation Prompt**, **Technical & Hierarchy Spec**, and **GSAP / WebGL Animation Hooks**. Link materials from `TAKSH_Master_Materials.blend`.

---

## **01. `takshashila-complex` (Chapter 01 — The Arrival / Hero)**

- **Purpose:** Monumental opening knowledge complex framing the Traditional Blue Gateway.
- **Target Polycount:** `45,000–60,000` tris (`takshashila-complex.glb`)

### **Blender Prompt**
> Model a monumental ancient-futuristic Indian knowledge complex inspired by Hampi's Vittala Temple and ancient Takshashila, reimagined in glacial stone. Build a wide stepped stone plinth (`40m × 28m`) flanked by two symmetrical colonnades of carved stone pillars with bracketed capitals and recessed geometric niches. Integrate subtle futuristic structural ribs and floating stone ring-halos above the outer courtyards. Keep the central axis completely open (`10m` wide causeway) so the camera can dolly straight toward the Traditional Blue Gateway. Apply `MAT_Glacial_Stone` to the masonry, `MAT_Brushed_Silver` to futuristic inlay ribs, and subtle `MAT_Ion_Cyan_Emissive` strips along the causeway floor edges.

### **Hierarchy & Animation Hooks**
- `Complex_Plinth_Main`, `Complex_Pillars_Left`, `Complex_Pillars_Right`, `Complex_Halos_Floating` (slow Y-rotation / hover), `Complex_Causeway_Lights`.
- **GSAP Hook:** Camera dollies along `-Z` toward the central gateway; parallax layers separate foreground pillars from distant ridges.

---

## **02. `traditional-blue-gateway` (Chapter 01/02 — Entry Transition)**

- **Purpose:** Hero focal point of Chapter 01 that illuminates and swings open to reveal Chapter 02.
- **Target Polycount:** `25,000–35,000` tris (`traditional-blue-gateway.glb`)

### **Blender Prompt**
> Model a towering, ornate Indian temple/palace gateway (`8m` wide × `11m` tall) with a stepped shikhar-inspired lintel, carved lotus/geometric reliefs, and two massive hinged double doors (`Door_Left`, `Door_Right`) with recessed brass-style studs recolored in brushed silver. Separate the intricate carved rune/mandala channels onto a dedicated emissive mesh (`Gateway_Runes_Emissive`) so they can be illuminated independently. Use `MAT_Carved_Teal_Wood` for the door panels and inner frame, `MAT_Glacial_Stone` for the outer archway, and `MAT_Ion_Cyan_Emissive` for the runes.

### **Hierarchy & Animation Hooks**
- `Gateway_Frame_Outer` (origin at bottom-center)
- `Gateway_Door_Left` (pivot/origin at left hinge edge!)
- `Gateway_Door_Right` (pivot/origin at right hinge edge!)
- `Gateway_Runes_Emissive` (material emission animated `0.0 → 6.0`)
- **GSAP Hook:** Scroll-scrubbed light reveal on `Gateway_Runes_Emissive`, followed by `Door_Left` (`rotation.y = -1.35 rad`) and `Door_Right` (`rotation.y = +1.35 rad`) swinging inward.

---

## **03. `projection-chamber` (Chapter 02 — The Awakening / Manifesto)**

- **Purpose:** Dark indigo sanctuary behind the gateway where the TAKSH manifesto film plays.
- **Target Polycount:** `15,000–25,000` tris (`projection-chamber.glb`)

### **Blender Prompt**
> Model an expansive, minimalist octagonal projection chamber (`24m` diameter × `14m` height) in dark indigo stone (`MAT_Glacial_Stone` darkened toward `#081321`). Line the perimeter with tall, slender fluted pillars and shallow stepped seating tiers. At the far end, place a monumental monolithic floating screen frame (`16:9` aspect ratio, `10m × 5.625m`) bordered by thin `MAT_Brushed_Silver` and `MAT_Ion_Cyan_Emissive` trim. Keep the center floor reflective (`Roughness 0.18` dark slate) to catch the projection glow.

### **Hierarchy & Animation Hooks**
- `Chamber_Shell`, `Chamber_Pillars`, `Chamber_Screen_Frame`, `Chamber_Screen_Surface` (UV-mapped `0–1` plane for HTML5 `<video>` texture in Three.js).

---

## **04. `grand-amphitheatre` (Chapter 03 — The Knowledge District)**

- **Purpose:** Architectural space for **01 / The Grand Stage (Celebrity Founder Keynote)** and **05 / The Founder's Council (Rapid Fire + Panel)**.
- **Target Polycount:** `35,000–50,000` tris (`grand-amphitheatre.glb`)

### **Blender Prompt**
> Model a breathtaking semi-circular Indian stepwell-inspired amphitheatre carved into glacial stone (`32m` diameter). Behind the central circular stage, create a tiered waterfall backdrop wall with vertical fluted stone channels and glowing `MAT_Ion_Cyan_Emissive` water-light curtains. Include subtle cantilevered viewing balconies (`MAT_Jali_Glass` + `MAT_Glacial_Stone`) for the Founder's Council upper tier.

### **Hierarchy & Animation Hooks**
- `Amphitheatre_Steps`, `Amphitheatre_Stage_Main`, `Amphitheatre_Waterfall_Backdrop`, `Amphitheatre_Balconies`.

---

## **05. `three-ornamental-arches` (Chapter 03 — Choose Your Path)**

- **Purpose:** Interactive 3-gateway courtyard for parallel sessions: **The Courtyard (Fireside Chat)**, **The Builder's Lab (Interactive Workshop)**, and **The Knowledge Chamber (Expert Session)**.
- **Target Polycount:** `30,000–45,000` tris (`three-ornamental-arches.glb`)

### **Blender Prompt**
> Create **one modular scalloped Indian cusped arch** (`4.5m` wide × `7m` tall) with carved spandrels (`MAT_Glacial_Stone`), duplicated into three side-by-side bays (`Arch_Listen`, `Arch_Build`, `Arch_Learn`) sharing a unified courtyard plinth. Inside each bay, model a distinct compact interior vignette (`4m` deep):
> 1. **Arch_Listen (The Courtyard):** Intimate circular stone seating around a cold-blue holographic hearth (`#327F98` / `#A6EDFF`).
> 2. **Arch_Build (The Builder's Lab):** Sleek cantilevered worktables, floating geometric prototypes, and wireframe grid panels (`#A6EDFF`).
> 3. **Arch_Learn (The Knowledge Chamber):** Curved futuristic library shelves with glowing indigo/lavender data-scrolls (`#A5AED9`).
> Give each arch its own emissive rim strip (`Arch_01_Glow`, `Arch_02_Glow`, `Arch_03_Glow`) so GSAP can illuminate the selected path.

### **Hierarchy & Animation Hooks**
- `Courtyard_Base`, `Arch_01_Courtyard` + `Arch_01_Glow`, `Arch_02_BuildersLab` + `Arch_02_Glow`, `Arch_03_KnowledgeChamber` + `Arch_03_Glow`.

---

## **06. `competition-arena` (Chapter 04 — The Arena)**

- **Purpose:** High-energy colosseum backdrop for **VentureForge**, **CaseX**, and **BrandStorm**.
- **Target Polycount:** `35,000–50,000` tris (`competition-arena.glb`)

### **Blender Prompt**
> Model a monumental circular futuristic arena (`45m` diameter) fusing Indian stepped-stadium geometry with sleek aerospace chrome. Alternate angled `MAT_Glacial_Stone` buttresses with swept `MAT_Chrome_Frost` structural ribs curving upward toward an open celestial sky. Place three raised hexagonal competition pedestals spaced evenly along the arena floor, each ringed with `MAT_Ion_Cyan_Emissive` light strips.

### **Hierarchy & Animation Hooks**
- `Arena_Structure`, `Arena_Chrome_Ribs`, `Arena_Pedestal_01`, `Arena_Pedestal_02`, `Arena_Pedestal_03`.

---

## **07. `futuristic-marketplace` (Chapter 05 — The Venture District)**

- **Purpose:** Reimagined Indian bazaar housing **Emerging Ventures Showcase** (20–25 startups) and **Mentor Hours**.
- **Target Polycount:** `30,000–45,000` tris (`futuristic-marketplace.glb`)

### **Blender Prompt**
> Model a symmetrical futuristic Indian marketplace street & central plaza (`40m × 40m`). Instead of traditional shops, create modular cantilevered startup pavilions combining `MAT_Glacial_Stone` columns with `MAT_Jali_Glass` geometric screens that glow softly from within. Include a shaded central mentorship colonnade (`Mentor_Hours_Zone`) and distinct illuminated building groups (`Building_Showcase`, `Building_MentorHours`) so individual structures can light up sequentially on scroll.

### **Hierarchy & Animation Hooks**
- `Marketplace_Plaza_Floor`, `Building_Emerging_Ventures`, `Building_Mentor_Hours`, `Marketplace_Jali_Screens` (emissive intensity controllable per building).

---

## **08. `investor-chamber` (Chapter 05 — Investor Arena & Startup Dealroom)**

- **Purpose:** Dark blue glass structures representing **Investor Arena** and **Startup Dealroom**.
- **Target Polycount:** `15,000–25,000` tris (`investor-chamber.glb`)

### **Blender Prompt**
> Model two sleek architectural monoliths flanking the Venture District plaza:
> 1. **Investor Arena:** A stepped dark-glass amphitheatre pavilion (`MAT_Jali_Glass` + `MAT_Chrome_Frost`) with a glowing circular pitch ring.
> 2. **Startup Dealroom:** A faceted crystalline dark-indigo tower (`MAT_Jali_Glass` + `MAT_Carved_Teal_Wood` fins) with private glowing meeting pods visible through translucent lattice panels.

### **Hierarchy & Animation Hooks**
- `Building_Investor_Arena`, `Investor_Arena_Glow`, `Building_Startup_Dealroom`, `Dealroom_Glow`.

---

## **09. `modular-tower` (Chapter 06 — The Foundry / 6 Months)**

- **Purpose:** Floating architectural components that assemble into a futuristic tower as the user scrolls.
- **Target Polycount:** `20,000–35,000` tris (`modular-tower.glb`)

### **Blender Prompt**
> Model a tall, slender futuristic Indian spire/tower (`22m` tall when assembled) sliced into **12–16 distinct modular architectural rings, stone buttresses, jali facades, and metallic core ribs**. **Crucial:** Keep every module as a separate object with its origin at its own geometric center, and model it in its **assembled** state at Frame 100 (or export with a clean `Tower_Module_01` … `Tower_Module_16` naming scheme). Use `MAT_Glacial_Stone` for outer heritage shells, `MAT_Brushed_Silver` for internal structural trusses, and `MAT_Ion_Cyan_Emissive` for the central energy core.

### **Hierarchy & Animation Hooks**
- `Tower_Foundation`, `Tower_Core_Beam`, `Tower_Module_01` through `Tower_Module_16`.
- **GSAP Hook:** GSAP `ScrollTrigger` interpolates each `Tower_Module_XX` from an exploded/floating offset (`y + random`, `rotation + random`) into its exact assembled `0,0,0` local transform.

---

## **10. `public-plaza` (Chapter 07 — The Confluence)**

- **Purpose:** Lively Gen-Z public square with surfaces ready for street-art textures and sticker decals.
- **Target Polycount:** `25,000–40,000` tris (`public-plaza.glb`)

### **Blender Prompt**
> Model a vibrant, multi-level futuristic Indian public plaza (`36m × 36m`) with wide stepped amphitheatre seating, sleek cyber-heritage kiosks, angled concrete/stone skate-friendly ramps, and tall architectural billboard/totem monoliths. Keep large, clean UV-unwrapped flat wall panels (`Plaza_Mural_Wall_01..04`) and totem faces specifically for applying Gen-Z street-art textures and sticker decals (`04-world-map-and-2d-overlays.md`). Use `MAT_Glacial_Stone`, `MAT_Heritage_Teal`, and `MAT_Lavender` accents.

### **Hierarchy & Animation Hooks**
- `Plaza_Ground_Tiers`, `Plaza_Kiosks`, `Plaza_Mural_Wall_01`..`04`, `Plaza_Totems`.
