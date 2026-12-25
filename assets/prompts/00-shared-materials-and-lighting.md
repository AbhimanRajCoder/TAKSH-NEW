# **00 — Shared Materials, Shaders & Lighting Rig**

> **Purpose:** Build a single `TAKSH_Master_Materials.blend` library first and **Link/Append** these materials into every asset file. This guarantees visual consistency across all 8 chapters.

---

## **1. Glacial Heritage Color Reference (Linear / sRGB)**

- **Midnight:** `#081321`
- **Himalayan:** `#142B45`
- **Indigo:** `#304D78`
- **Heritage Teal:** `#327F98`
- **Glacier:** `#83BBD4`
- **Lavender:** `#A5AED9`
- **Ion Cyan:** `#A6EDFF`
- **Porcelain:** `#EDF5FA`

---

## **2. Shared Material Recipes (Blender Principled BSDF)**

### **`MAT_Glacial_Stone` (Primary Architecture)**
*Prompt for Blender / Shader Artist:*
> Create a weathered, cold-toned carved Indian sandstone/basalt material. Base Color mixes **Himalayan (`#142B45`)** and **Indigo (`#304D78`)** driven by a subtle large-scale `Noise Texture` (Scale 4.5, Detail 8) and `Ambient Occlusion` darkened in crevices to **Midnight (`#081321`)**. Roughness: `0.62–0.82` driven by a high-frequency grit map. Metallic: `0.05`. Subtle Bump (`0.18`) from fine chisel/stone grain. Add a slight top-facing frost mask (`Normal.Z > 0.75`) blending **Glacier (`#83BBD4`)** dust at `Roughness 0.45`.

### **`MAT_Carved_Teal_Wood` (Gateways & Heritage Trim)**
*Prompt for Blender / Shader Artist:*
> Create an ancient lacquered Indian temple wood recolored in desaturated **Heritage Teal (`#327F98`)** with deep **Midnight (`#081321`)** recesses. Use a directional `Noise Texture` stretched along Z for wood grain. Roughness: `0.42–0.65`. Coat Weight: `0.15` for a subtle satin sheen. Edge wear mask (`Bevel` / `Pointiness`) slightly lightens raised carvings toward **Glacier (`#83BBD4`)**.

### **`MAT_Ion_Cyan_Emissive` (Illuminated Carvings & UI Lines)**
*Prompt for Blender / Shader Artist:*
> Create a crisp, cold crystalline emission material for animated runes, arch highlights, and energy conduits. Base Color: `#A6EDFF`. Emission Color: **Ion Cyan (`#A6EDFF`)**. Emission Strength: `4.0` to `8.0` (animated via driver or GSAP uniform in Three.js from `0.0` to `6.0`). Add a slight `Fresnel` falloff toward **Glacier (`#83BBD4`)** so edges glow softly without blowing out into white.

### **`MAT_Chrome_Frost` (Competition Arena & BrandStorm)**
*Prompt for Blender / Shader Artist:*
> Create a cold brushed chrome-blue metal. Base Color: **Glacier (`#83BBD4`)** tinted toward **Indigo (`#304D78`)**. Metallic: `0.95`. Roughness: `0.14–0.28` with fine anisotropic-style brushed streaks.

### **`MAT_Brushed_Silver` (VentureForge Rocket & Structural Ribs)**
*Prompt for Blender / Shader Artist:*
> Create a sleek aerospace silver-porcelain alloy. Base Color: **Porcelain (`#EDF5FA`)** mixed 15% with **Glacier (`#83BBD4`)**. Metallic: `0.92`. Roughness: `0.18–0.30`. Add subtle panel-line bump (`0.08`).

### **`MAT_Frozen_Crystal` (CaseX Chess & Holographic Accents)**
*Prompt for Blender / Shader Artist:*
> Create a translucent glacial ice/crystal shader. Base Color: **Ion Cyan (`#A6EDFF`)** / **Porcelain (`#EDF5FA`)**. Transmission Weight: `0.88`. IOR: `1.31` (ice) to `1.45`. Roughness: `0.08–0.18` with internal `Voronoi` crackle bump (`0.06`). For Three.js `.glb` compatibility, also prepare a `MeshPhysicalMaterial`-friendly variant (`alphaMode: BLEND`, `roughness: 0.12`, subtle emissive rim).

### **`MAT_Jali_Glass` (Venture District & Investor Chamber)**
*Prompt for Blender / Shader Artist:*
> Create dark indigo architectural glass with etched geometric Indian jali latticework. Base Color: **Midnight (`#081321`)** / **Himalayan (`#142B45`)**. Roughness: `0.06` on glass panes, `0.45` on etched jali lines. Alpha/Opacity: `0.55` on glass, `1.0` on lattice frame. Metallic: `0.15`.

### **`MAT_Snow_Ice` (Himalayan Terrain)**
*Prompt for Blender / Shader Artist:*
> Create a crisp high-altitude snow and glacial ice shader. Snow areas: **Porcelain (`#EDF5FA`)** with subtle **Glacier (`#83BBD4`)** subsurface scattering (`Subsurface Weight: 0.35`, `Subsurface Radius: (0.2, 0.5, 1.0)`), `Roughness: 0.55`. Steep slopes (`Slope < 0.65`) expose **Himalayan (`#142B45`)** dark slate rock.

---

## **3. Master Lighting & Atmosphere Rig (`TAKSH_Cold_Sky_Rig`)**

Use this lighting setup for all beauty renders and baked lightmaps:

1. **Sky / World Shader:**
   - Pale celestial gradient from **Midnight (`#081321`)** at zenith to **Himalayan (`#142B45`)** / **Glacier (`#83BBD4`)** at the horizon. No warm sun tint.
2. **Key Light (Cold Sun / Celestial):**
   - `Sun` lamp, Angle `2.5°`, Color `#D8F3FF` (cold ice white), Strength `2.8`, Elevation `22°`, Azimuth `-35°` (creates long dramatic architectural shadows across carved reliefs).
3. **Fill / Ambient Bounce:**
   - Large `Area` light from opposite side, Color `#304D78` (Indigo), Strength `120W`, soft spread.
4. **Rim / Accent Lights:**
   - `Area` or `Spot` rim lights tinted **Ion Cyan (`#A6EDFF`)** or **Lavender (`#A5AED9`)** behind hero silhouettes to separate them from the `#081321` background.
5. **Volumetric Cold Mist (For Renders):**
   - World or bounding-box `Principled Volume`: Color `#83BBD4`, Density `0.008–0.018`, Anisotropy `0.45`. (In Three.js WebGL, replicate with `THREE.FogExp2('#081321', 0.012)` + soft particle sprites.)

---

## **4. Render & Camera Defaults**

- **Engine:** Cycles (GPU, 128–256 samples with OpenImageDenoise) for beauty renders; EEVEE Next for rapid lookdev.
- **Color Management:** `AgX` (Medium High Contrast) — keeps `#A6EDFF` highlights crisp without clipping.
- **Focal Lengths:**
  - Monumental Architecture: `24mm–35mm` (emphasizes scale)
  - Hero Sculptures / Portraits: `50mm–85mm` (clean product/editorial framing)
