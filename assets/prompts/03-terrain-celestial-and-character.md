# **03 — Terrain, Celestial & Character Assets**

---

## **15. `himalayan-terrain` (Transitions & Chapter 08 — The Next Chapter)**

- **Purpose:** Snow and ice mountain ridges connecting districts and forming the final summit peak.
- **Target Polycount:** `40,000–60,000` tris (`himalayan-terrain.glb`)

### **Blender Prompt**
> Create a sweeping, stylized high-altitude Himalayan mountain range (`300m × 300m`) with sharp wind-carved ridges, a glacial valley path connecting the Knowledge District to the Arena, and a dramatic elevated overlook cliff (`Peak_Overlook`) for Chapter 08. Use Blender's `A.N.T. Landscape` or displacement modifiers with ridged multifractal noise, then decimate/retopologize cleanly for WebGL. Apply `MAT_Snow_Ice` (snow on gentle slopes `#EDF5FA`, dark slate `#142B45` on steep cliffs). Include a flat reflective glacial lake plane (`Glacial_Lake`, `Roughness 0.08`) in the foreground of Chapter 08 to mirror the giant planet.

### **Hierarchy & Animation Hooks**
- `Terrain_Main_Mesh`, `Terrain_Peak_Overlook`, `Terrain_Glacial_Lake`.

---

## **16. `giant-celestial-planet` (Chapter 08 — The Next Chapter)**

- **Purpose:** Enormous cobalt blue planet filling the sky behind the Himalayan peak and Young Traveller.
- **Target Polycount:** `12,000–20,000` tris (`giant-celestial-planet.glb` + high-res `4096×2048` equirectangular texture)

### **Blender Prompt**
> Create a massive celestial planet (`Sphere`, 64×32 segments) with a thin outer atmospheric Fresnel rim shell (`Planet_Atmosphere`) and an optional subtle crystalline debris ring (`Planet_Ring`). Texture the surface procedurally with swirling cobalt-blue, **Indigo (`#304D78`)**, **Heritage Teal (`#327F98`)**, and **Glacier (`#83BBD4`)** atmospheric cloud bands—strictly cold tones, no warm hues. Make the outer atmosphere shell glow with **Ion Cyan (`#A6EDFF`)** at grazing angles (Fresnel). Bake a `4096×2048` BaseColor + Roughness map for crisp close-ups.

### **Hierarchy & Animation Hooks**
- `Planet_Core`, `Planet_Atmosphere`, `Planet_Ring` (extremely slow axial rotation `0.002 rad/s`).

---

## **17. `young-traveller` (Recurring Protagonist & Chapter 08)**

- **Purpose:** Anime-inspired young Indian founder appearing occasionally throughout the journey and standing at the summit overlook in Chapter 08.
- **Target Polycount:** `14,000–20,000` tris (`young-traveller.glb`)

### **Blender Prompt**
> Model a stylized, anime-inspired young Indian founder/traveller (`1.75m` tall) wearing contemporary tech-heritage outerwear: a tailored dark-indigo (`#142B45`) long coat or cropped jacket with subtle **Heritage Teal (`#327F98`)** geometric trim, dark trousers, sturdy futuristic boots, and a minimal satchel/backpack. Keep facial features clean, expressive, and stylized (not hyper-realistic). Use a clean cel-shaded/PBR hybrid material with crisp rim highlights (`#A6EDFF`).
>
> **Poses / Animations (Export as NLA Strips in `.glb`):**
> - `Pose_Idle_Breeze`: Subtle breathing + coat hem/scarf sway (for Chapter 08 overlook).
> - `Pose_Looking_Up`: Head tilted slightly toward the giant planet/gateway.
> - `Pose_Walking_Slow`: Calm forward stride for occasional district appearances.

### **Hierarchy & Animation Hooks**
- `Traveller_Armature` (rigged with clean humanoid hierarchy + 2–3 coat-tail bones), `Traveller_Mesh`.
- **Design Rule:** Keep the character as an atmospheric narrative anchor—never turn the experience into a playable 3D game.
