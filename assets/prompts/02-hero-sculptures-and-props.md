# **02 — Hero Competition Sculptures & Modular Props**

---

## **11. `rocket-sculpture` (Chapter 04 — VentureForge · ₹1,00,000)**

- **Purpose:** Floating metallic silver hero sculpture representing *From problem to venture*.
- **Target Polycount:** `10,000–16,000` tris (`rocket-sculpture.glb`)

### **Blender Prompt**
> Model a sleek, stylized sculptural rocket (`3.5m` tall) that fuses aerospace engineering with subtle Indian geometric engravings. Give it swept delta fins, a faceted nosecone, and a recessed thruster ring. Engrave fine mandala/circuit panel lines into the fuselage. Apply `MAT_Brushed_Silver` for the main hull, `MAT_Chrome_Frost` for the fins, and `MAT_Ion_Cyan_Emissive` inside the thruster core and engraved seams.

### **Hierarchy & Animation Hooks**
- `Rocket_Body`, `Rocket_Thruster_Glow`, `Rocket_Orbit_Ring` (optional thin tilted orbital ring around the rocket for slow rotation).
- **GSAP Hook:** Gentle float + Y-axis rotation on scroll/hover in the VentureForge card/panel.

---

## **12. `chess-sculpture` (Chapter 04 — CaseX · ₹60,000)**

- **Purpose:** Frozen crystal hero sculpture representing *Think strategically. Solve real business problems.*
- **Target Polycount:** `8,000–14,000` tris (`chess-sculpture.glb`)

### **Blender Prompt**
> Model an iconic, sharp-faceted **Chess Knight or King** (`3m` tall) sculpted like a carved glacial ice crystal. Use crisp beveled planes (low-poly crystalline aesthetic with razor-sharp edges, not blobby subdivisions) and a minimal floating hexagonal base. Apply `MAT_Frozen_Crystal` with subtle internal fracture planes and a thin `MAT_Ion_Cyan_Emissive` core filament running vertically through the center.

### **Hierarchy & Animation Hooks**
- `Chess_Piece_Crystal`, `Chess_Core_Filament`, `Chess_Base_Ring`.

---

## **13. `megaphone-sculpture` (Chapter 04 — BrandStorm · ₹40,000)**

- **Purpose:** Chrome blue hero sculpture representing *Build the brand. Win the market.*
- **Target Polycount:** `8,000–14,000` tris (`megaphone-sculpture.glb`)

### **Blender Prompt**
> Model a bold, retro-futuristic sculptural megaphone (`2.8m` long) with an oversized flared bell, sleek ergonomic handle, and **3 concentric floating soundwave rings** expanding outward from the mouth. Apply `MAT_Chrome_Frost` to the megaphone body, `MAT_Brushed_Silver` to trim bands, and `MAT_Ion_Cyan_Emissive` / `MAT_Lavender` to the expanding soundwave rings.

### **Hierarchy & Animation Hooks**
- `Megaphone_Body`, `Megaphone_Wave_01`, `Megaphone_Wave_02`, `Megaphone_Wave_03` (GSAP pulses scale & opacity sequentially).

---

## **14. `supporting-props-kit` (Reusable Across All Chapters)**

- **Purpose:** Lightweight kitbash library for populating districts without inflating `.glb` size.
- **Target Polycount:** `1,000–5,000` tris per prop (`supporting-props-kit.glb`)

### **Blender Prompt**
> Create a modular kitbash collection on a clean grid, each with bottom-center origin:
> 1. `Prop_Carved_Pillar`: `6m` octagonal Indian pillar (`MAT_Glacial_Stone` + `MAT_Ion_Cyan_Emissive` collar).
> 2. `Prop_Jali_Panel`: `3m × 4m` geometric lattice screen (`MAT_Jali_Glass`).
> 3. `Prop_Holographic_Totem`: `2.5m` floating info-pedestal with `MAT_Ion_Cyan_Emissive` frame.
> 4. `Prop_Glacial_Bird`: Low-poly stylized bird silhouette (`300` tris) with 2-bone wing flap animation for Chapter 01 sky.
> 5. `Prop_Ice_Shard_Cluster`: 3–4 sharp crystalline rock shards for foreground parallax.
