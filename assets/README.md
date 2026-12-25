# **TAKSH 2027 — Blender Asset Production Hub**

This directory contains the complete 3D & visual asset specification for **TAKSH 2027** (*Ancient Roots. Future Founders.*), designed around the **Glacial Heritage** universe (`design.md`).

Instead of disconnected scenes, all assets are designed to share a unified material library, lighting temperature, and modular scale so they can either live inside one continuous **World `.blend`** or be exported individually as Draco-compressed `.glb` files and `.webp` fallback renders for Next.js + Three.js + GSAP.

---

## **Directory Structure**

```text
assets/
├── README.md                                      # Master index, manifest & export checklist
├── prompts/
│   ├── 00-shared-materials-and-lighting.md        # Shared Glacial Heritage shaders & cold HDRI rig
│   ├── 01-architecture-and-environments.md        # Chapters 01–07 architectural setpieces (10 assets)
│   ├── 02-hero-sculptures-and-props.md            # VentureForge, CaseX, BrandStorm & modular kit (4 assets)
│   ├── 03-terrain-celestial-and-character.md      # Himalayan terrain, Cobalt Planet & Young Traveller (3 assets)
│   └── 04-world-map-and-2d-overlays.md            # Continuous world assembly & Gen-Z street-art/sticker assets
├── blender/                                       # Working .blend source files (add as you build)
├── textures/                                      # Baked PBR maps, jali alphas, street-art decals
├── exports/                                       # Draco-compressed .glb files for Next.js /public/models
└── renders/                                       # 1920x1080 .webp beauty & mobile fallback renders
```

---

## **Master Asset Manifest**

| ID | Asset Name | Chapter | Visual Identity | Target Tris (`.glb`) | Prompt File |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `takshashila-complex` | Ch. 01 Hero | Glacial stone, carved pillars | `45k–60k` | [01-architecture-and-environments.md](./prompts/01-architecture-and-environments.md) |
| `02` | `traditional-blue-gateway` | Ch. 01/02 | Carved wood, teal, cyan runes | `25k–35k` | [01-architecture-and-environments.md](./prompts/01-architecture-and-environments.md) |
| `03` | `projection-chamber` | Ch. 02 Manifesto | Dark indigo hall, screen monolith | `15k–25k` | [01-architecture-and-environments.md](./prompts/01-architecture-and-environments.md) |
| `04` | `grand-amphitheatre` | Ch. 03 Experiences | Indian stone steps, waterfall stage | `35k–50k` | [01-architecture-and-environments.md](./prompts/01-architecture-and-environments.md) |
| `05` | `three-ornamental-arches` | Ch. 03 Parallel | Modular arch + 3 interior pods | `30k–45k` | [01-architecture-and-environments.md](./prompts/01-architecture-and-environments.md) |
| `06` | `competition-arena` | Ch. 04 Arena | Chrome & glacial stone colosseum | `35k–50k` | [01-architecture-and-environments.md](./prompts/01-architecture-and-environments.md) |
| `07` | `futuristic-marketplace` | Ch. 05 Venture | Glass & jali pavilions | `30k–45k` | [01-architecture-and-environments.md](./prompts/01-architecture-and-environments.md) |
| `08` | `investor-chamber` | Ch. 05 Venture | Dark blue glass monoliths | `15k–25k` | [01-architecture-and-environments.md](./prompts/01-architecture-and-environments.md) |
| `09` | `modular-tower` | Ch. 06 Foundry | Floating stone & metal assembly | `20k–35k` | [01-architecture-and-environments.md](./prompts/01-architecture-and-environments.md) |
| `10` | `public-plaza` | Ch. 07 Confluence | Street-art plaza & stage totems | `25k–40k` | [01-architecture-and-environments.md](./prompts/01-architecture-and-environments.md) |
| `11` | `rocket-sculpture` | Ch. 04 VentureForge | Metallic silver, carved fins | `10k–16k` | [02-hero-sculptures-and-props.md](./prompts/02-hero-sculptures-and-props.md) |
| `12` | `chess-sculpture` | Ch. 04 CaseX | Frozen crystal king/knight | `8k–14k` | [02-hero-sculptures-and-props.md](./prompts/02-hero-sculptures-and-props.md) |
| `13` | `megaphone-sculpture` | Ch. 04 BrandStorm | Chrome blue + soundwave rings | `8k–14k` | [02-hero-sculptures-and-props.md](./prompts/02-hero-sculptures-and-props.md) |
| `14` | `supporting-props-kit` | All Chapters | Jali panels, pillars, birds, particles | `1k–5k` ea | [02-hero-sculptures-and-props.md](./prompts/02-hero-sculptures-and-props.md) |
| `15` | `himalayan-terrain` | Transitions & Ch. 08 | Snow ridges, glacial ice valley | `40k–60k` | [03-terrain-celestial-and-character.md](./prompts/03-terrain-celestial-and-character.md) |
| `16` | `giant-celestial-planet` | Ch. 08 Finale | Cobalt blue planet & frost rings | `12k–20k` | [03-terrain-celestial-and-character.md](./prompts/03-terrain-celestial-and-character.md) |
| `17` | `young-traveller` | Recurring / Ch. 08 | Anime-inspired founder protagonist | `14k–20k` | [03-terrain-celestial-and-character.md](./prompts/03-terrain-celestial-and-character.md) |
| `18` | `world-map-and-2d-kit` | Navigation / Ch. 07 | Unified world `.blend` + sticker decals | N/A | [04-world-map-and-2d-overlays.md](./prompts/04-world-map-and-2d-overlays.md) |

---

## **Universal Blender Export Checklist**

Before exporting any asset to `assets/exports/<asset-name>.glb`:

1. **Apply Transforms:** `Ctrl + A` → Apply All Transforms (Scale `1.0`, Rotation `0°`).
2. **Normals & Geometry:** Recalculate Outside Normals (`Shift + N`), remove duplicate vertices (`M` → By Distance), triangulate or verify clean quads.
3. **Origin:** Bottom-center `(0, 0, 0)` for buildings/characters; geometric center for floating sculptures/tower modules.
4. **Naming:** Name meshes clearly (e.g., `Gateway_Door_Left`, `Gateway_Door_Right`, `Gateway_Runes_Emissive`) so GSAP/Three.js can target individual child nodes by name.
5. **Materials:** Bake complex procedural Blender nodes (Noise, Voronoi, Ambient Occlusion) into `1024×1024` or `2048×2048` PBR maps (`BaseColor`, `Roughness`, `Normal`, `Emissive`) before `.glb` export.
6. **GLTF Export Settings:** Format `glTF Binary (.glb)`, `+Y Up` checked, `Apply Modifiers` checked, `Draco Mesh Compression` enabled (Quantization: Position 14, Normal 10, TexCoord 12).
7. **Fallback Render:** Render one `1920×1080` `.webp` beauty shot (transparent or `#081321` midnight background) into `assets/renders/`.
