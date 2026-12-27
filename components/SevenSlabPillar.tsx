"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import * as THREE from "three";

const SLAB_LABELS: { title: string; question: string }[] = [
  { title: "VISION", question: "What can we imagine?" },
  { title: "INNOVATION", question: "What can we change?" },
  { title: "ENTERPRISE", question: "What can we build?" },
  { title: "LEADERSHIP", question: "Who will lead?" },
  { title: "CAPITAL", question: "How will we grow?" },
  { title: "COLLABORATION", question: "Who will build with us?" },
  { title: "IMPACT", question: "What will we leave behind?" },
];

// Tonal ombre shades stepping from deepest Winter Teal (top) to misty Frost-Cream (bottom)
const SLAB_SHADES = [
  "#1E6275", // 01 VISION — Deep Abyss Teal
  "#2B7B8E", // 02 INNOVATION — Dark Winter Teal
  "#3F94A2", // 03 ENTERPRISE — Cerulean Teal
  "#5BAAB3", // 04 LEADERSHIP — Glacial Teal
  "#7FC0C4", // 05 CAPITAL — Seafoam Frost
  "#A9D5D5", // 06 COLLABORATION — Pale Mist Aqua
  "#D4E6DF", // 07 IMPACT — Misty Frost-Cream
] as const;

// Tight, architectural vertical spacing for a monumental museum-grade monolith stack
const SLAB_SPACING = 1.62;
const TOTAL_HEIGHT = (SLAB_LABELS.length - 1) * SLAB_SPACING;

// Subtle bottom-to-top entry offsets so each slab rises and locks onto the stack
const ENTRY_OFFSETS: { x: number; y: number; z: number; ry: number }[] = [
  { x: -1.1, y: -2.2, z: 0.5, ry: -0.14 },
  { x: 1.0, y: -2.0, z: -0.35, ry: 0.12 },
  { x: -0.95, y: -1.9, z: 0.4, ry: -0.1 },
  { x: 0.9, y: -1.8, z: -0.28, ry: 0.09 },
  { x: -0.8, y: -1.7, z: 0.35, ry: -0.08 },
  { x: 0.75, y: -1.6, z: -0.2, ry: 0.06 },
  { x: 0.0, y: -2.4, z: 0.55, ry: 0.04 },
];

// Deterministic hash for natural stone grain inside carved inscriptions
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// Convert a normalized height buffer (0..1) into a crisp tangent-space normal map
function heightToNormalCanvas(
  heightField: Float32Array,
  w: number,
  h: number,
  strength: number
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  const d = img.data;

  const sample = (x: number, y: number) => {
    const cx = x < 0 ? 0 : x >= w ? w - 1 : x;
    const cy = y < 0 ? 0 : y >= h ? h - 1 : y;
    return heightField[cy * w + cx];
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Sobel gradient for smooth, artifact-free rock & chisel normals
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;

      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      const idx = (y * w + x) * 4;
      d[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

// Build carved relief normalMap/roughnessMap + Winter Teal / Frost-Cream colorMap from the sandstone photo
function deriveMapsFromImage(sourceTex: THREE.Texture) {
  const w = 1024;
  const h = 512;

  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = w;
  srcCanvas.height = h;
  const sCtx = srcCanvas.getContext("2d")!;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext("2d")!;

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext("2d")!;

  const img = sourceTex.image as HTMLImageElement | HTMLCanvasElement | ImageBitmap;
  sCtx.drawImage(img, 0, 0, w, h);

  const srcData = sCtx.getImageData(0, 0, w, h).data;
  const cImg = cCtx.createImageData(w, h);
  const rImg = rCtx.createImageData(w, h);
  const heightField = new Float32Array(w * h);

  // Measure min/max luminance so the teal/ivory ramp spans the full carved depth
  let minLum = 1;
  let maxLum = 0;
  for (let i = 0; i < w * h; i++) {
    const lum =
      (srcData[i * 4] * 0.299 +
        srcData[i * 4 + 1] * 0.587 +
        srcData[i * 4 + 2] * 0.114) /
      255;
    heightField[i] = lum;
    if (lum < minLum) minLum = lum;
    if (lum > maxLum) maxLum = lum;
  }
  const lumSpan = Math.max(0.001, maxLum - minLum);

  // Neutral-cool carved luminance ramp so each slab's unique SLAB_SHADES tint multiplies cleanly
  const stops: [number, number, number, number][] = [
    [0.0, 108, 128, 134],  // Deep shadow inside carved hollows
    [0.45, 178, 194, 196], // Mid carved walls
    [0.78, 224, 234, 232], // Upper ridges
    [1.0, 255, 255, 255],  // Crisp carved highlights
  ];

  const sampleRamp = (t: number): [number, number, number] => {
    for (let s = 0; s < stops.length - 1; s++) {
      const a = stops[s];
      const b = stops[s + 1];
      if (t >= a[0] && t <= b[0]) {
        const k = (t - a[0]) / (b[0] - a[0]);
        return [
          a[1] + (b[1] - a[1]) * k,
          a[2] + (b[2] - a[2]) * k,
          a[3] + (b[3] - a[3]) * k,
        ];
      }
    }
    return [230, 237, 224];
  };

  for (let i = 0; i < w * h; i++) {
    const t = Math.max(0, Math.min(1, (heightField[i] - minLum) / lumSpan));
    // Subtle contrast curve to keep scalloped ridges crisp in cream and hollows rich teal
    const curved = Math.pow(t, 0.92);
    const [r, g, b] = sampleRamp(curved);

    // Faint organic print grain like the reference image
    const grain = (hash(i * 0.619) - 0.5) * 10;
    const idx = i * 4;
    cImg.data[idx] = Math.max(0, Math.min(255, r + grain));
    cImg.data[idx + 1] = Math.max(0, Math.min(255, g + grain));
    cImg.data[idx + 2] = Math.max(0, Math.min(255, b + grain));
    cImg.data[idx + 3] = 255;

    // Carved ridges catch subtle light; recessed hollows stay deep matte
    const rv = Math.max(158, Math.min(248, 244 - t * 72));
    rImg.data[idx] = rv;
    rImg.data[idx + 1] = rv;
    rImg.data[idx + 2] = rv;
    rImg.data[idx + 3] = 255;
  }
  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalCanvas = heightToNormalCanvas(heightField, w, h, 4.2);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(1.35, 0.72);
  colorMap.anisotropy = 8;
  colorMap.needsUpdate = true;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(1.35, 0.72);
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1.35, 0.72);

  return { colorMap, normalMap, roughnessMap };
}

// Crisp, high-legibility V-carved inscription texture (pillar heading + core question)
function createInscriptionTexture(
  entry: { title: string; question: string },
  slabIndex: number
) {
  const { title, question } = entry;
  const isDarkSlab = slabIndex <= 2;
  const w = 2048;
  const h = 512;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext("2d")!;

  const heightCanvas = document.createElement("canvas");
  heightCanvas.width = w;
  heightCanvas.height = h;
  const hCtx = heightCanvas.getContext("2d")!;

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext("2d")!;

  ctx.clearRect(0, 0, w, h);
  hCtx.fillStyle = "#FFFFFF";
  hCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = "#E0E0E0";
  rCtx.fillRect(0, 0, w, h);

  const maxTitleWidth = w * 0.82;
  let titleSize = 136;
  const titleTracking = title.length > 10 ? 14 : 22;

  const measureTracked = (
    c: CanvasRenderingContext2D,
    text: string,
    size: number,
    tracking: number,
    fontSpec: string
  ) => {
    c.font = fontSpec.replace("{size}", String(size));
    return c.measureText(text).width + tracking * Math.max(0, text.length - 1);
  };

  const titleFont = '700 {size}px Georgia, "Times New Roman", serif';
  while (
    measureTracked(ctx, title, titleSize, titleTracking, titleFont) > maxTitleWidth &&
    titleSize > 76
  ) {
    titleSize -= 2;
  }

  const questionTracking = 2;
  const questionFont = '600 {size}px system-ui, -apple-system, "Segoe UI", sans-serif';
  let questionSize = 72;
  while (
    measureTracked(ctx, question, questionSize, questionTracking, questionFont) >
      w * 0.82 &&
    questionSize > 48
  ) {
    questionSize -= 2;
  }

  const titleY = h * 0.34;
  const ruleY = h * 0.565;
  const questionY = h * 0.745;

  const drawTrackedText = (
    c: CanvasRenderingContext2D,
    text: string,
    size: number,
    tracking: number,
    fontSpec: string,
    cx: number,
    cy: number
  ) => {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = fontSpec.replace("{size}", String(size));
    const totalW = measureTracked(c, text, size, tracking, fontSpec);
    let x = cx - totalW / 2;
    for (const ch of text) {
      const cw = c.measureText(ch).width;
      c.fillText(ch, x + cw / 2, cy);
      x += cw + tracking;
    }
  };

  const drawRule = (c: CanvasRenderingContext2D, dx = 0, dy = 0) => {
    const rw = w * 0.16;
    c.fillRect(w / 2 - rw / 2 + dx, ruleY - 1.5 + dy, rw, 3);
  };

  const drawAll = (c: CanvasRenderingContext2D, dx = 0, dy = 0) => {
    drawTrackedText(c, title, titleSize, titleTracking, titleFont, w / 2 + dx, titleY + dy);
    drawRule(c, dx, dy);
    drawTrackedText(
      c,
      question,
      questionSize,
      questionTracking,
      questionFont,
      w / 2 + dx,
      questionY + dy
    );
  };

  // --- 1. Refined shallow V-cut height map (keeps thin strokes razor sharp) ---
  hCtx.save();
  hCtx.filter = "blur(2.5px)";
  hCtx.fillStyle = "#888888";
  drawAll(hCtx);
  hCtx.restore();

  hCtx.save();
  hCtx.filter = "blur(0.6px)";
  hCtx.fillStyle = "#3A3A3A";
  drawAll(hCtx);
  hCtx.restore();

  const hData = hCtx.getImageData(0, 0, w, h).data;
  const heightField = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    heightField[i] = hData[i * 4] / 255;
  }
  const normalCanvas = heightToNormalCanvas(heightField, w, h, 2.2);

  // --- 2. Color map: crisp engraved bevel + high-contrast readable lettering ---
  // Bottom-right lit chisel edge
  ctx.fillStyle = isDarkSlab
    ? "rgba(235, 245, 236, 0.35)"
    : "rgba(240, 248, 240, 0.72)";
  drawAll(ctx, 2, 3);

  // Top-left deep inner cut shadow
  ctx.fillStyle = isDarkSlab
    ? "rgba(4, 18, 26, 0.9)"
    : "rgba(4, 20, 28, 0.78)";
  drawAll(ctx, -2, -3);

  // Solid, crisp main carved letter fill
  ctx.fillStyle = isDarkSlab ? "#F0F5EC" : "#0B2B38";
  drawTrackedText(ctx, title, titleSize, titleTracking, titleFont, w / 2, titleY);

  // Subtle carved hairline divider
  ctx.fillStyle = isDarkSlab
    ? "rgba(230, 240, 228, 0.55)"
    : "rgba(11, 43, 56, 0.48)";
  drawRule(ctx);

  // Crisp, clearly legible core question
  ctx.fillStyle = isDarkSlab ? "#DFECE4" : "#10394A";
  drawTrackedText(
    ctx,
    question,
    questionSize,
    questionTracking,
    questionFont,
    w / 2,
    questionY
  );

  // Very subtle stone grain so letters belong to the rock without losing sharpness
  ctx.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 900; i++) {
    const sx = hash(i * 17.3) * w;
    const sy = hash(i * 31.1) * h;
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(8, 24, 34, 0.08)" : "rgba(240, 248, 240, 0.07)";
    ctx.fillRect(sx, sy, 3, 2);
  }
  ctx.globalCompositeOperation = "source-over";

  // --- 3. Roughness map ---
  rCtx.fillStyle = "#8C8C8C";
  drawAll(rCtx);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 8;
  colorMap.needsUpdate = true;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.anisotropy = 8;
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 8;
  roughnessMap.needsUpdate = true;

  return { colorMap, normalMap, roughnessMap };
}

interface PillarSceneProps {
  progressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

function PillarScene({ progressRef, pointerRef }: PillarSceneProps) {
  const { scene: gltfScene } = useGLTF("/TAKSH_Single_Slab.glb");
  const sandstoneTex = useTexture("/textures/TCom_CarvedSandstoneWallA_header.jpg");
  const rootGroupRef = useRef<THREE.Group>(null);
  const slabRefs = useRef<(THREE.Group | null)[]>([]);

  const { slabMeshes, stoneMaps, labelTextures, disposables } = useMemo(() => {
    const maps = deriveMapsFromImage(sandstoneTex);

    // One distinct carved stone material per slab (7 tonal shades top -> bottom)
    const stoneMats = SLAB_SHADES.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          map: maps.colorMap,
          normalMap: maps.normalMap,
          normalScale: new THREE.Vector2(2.05, 2.05),
          roughness: 0.92,
          metalness: 0.04,
          roughnessMap: maps.roughnessMap,
          side: THREE.DoubleSide,
        })
    );

    // Subtle frosted cream-ice edge matching reference highlights
    const matIce = new THREE.MeshPhysicalMaterial({
      color: "#D5E8E2",
      roughness: 0.24,
      metalness: 0.04,
      transmission: 0.52,
      transparent: true,
      opacity: 0.86,
      ior: 1.33,
      thickness: 0.4,
      side: THREE.DoubleSide,
    });

    // Cohesive frost-cream metallic trim
    const matGold = new THREE.MeshStandardMaterial({
      color: "#DCE6DB",
      roughness: 0.34,
      metalness: 0.52,
      side: THREE.DoubleSide,
    });

    // Cohesive seafoam-teal brushed trim
    const matSilver = new THREE.MeshStandardMaterial({
      color: "#7BB6BC",
      roughness: 0.32,
      metalness: 0.62,
      side: THREE.DoubleSide,
    });

    const perSlabParts = SLAB_LABELS.map((_, slabIdx) => {
      const parts: { geometry: THREE.BufferGeometry; material: THREE.Material }[] = [];
      gltfScene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const matName =
            child.material instanceof THREE.Material ? child.material.name : "";
          let targetMat: THREE.Material = stoneMats[slabIdx];
          if (matName.includes("Ice")) targetMat = matIce;
          else if (matName.includes("Gold")) targetMat = matGold;
          else if (matName.includes("Silver")) targetMat = matSilver;
          parts.push({ geometry: child.geometry, material: targetMat });
        }
      });
      return parts;
    });

    const textures = SLAB_LABELS.map((label, idx) =>
      createInscriptionTexture(label, idx)
    );

    return {
      slabMeshes: perSlabParts,
      stoneMaps: maps,
      labelTextures: textures,
      disposables: [...stoneMats, matIce, matGold, matSilver],
    };
  }, [gltfScene, sandstoneTex]);

  useEffect(() => {
    return () => {
      stoneMaps.colorMap.dispose();
      stoneMaps.normalMap.dispose();
      stoneMaps.roughnessMap.dispose();
      labelTextures.forEach((t) => {
        t.colorMap.dispose();
        t.normalMap.dispose();
        t.roughnessMap.dispose();
      });
      disposables.forEach((m) => m.dispose());
    };
  }, [stoneMaps, labelTextures, disposables]);

  const smoothProgressRef = useRef(0);
  const smoothPointerRef = useRef({ x: 0, y: 0 });

  // Ensure all 7 slabs stay rock-steady and centered at their exact target positions when assembled
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const targetP = Math.max(0, Math.min(1, progressRef.current));
    // Lenis already provides silky wheel smoothing; stay locked in sync (zero stacked lag)
    smoothProgressRef.current = Math.max(smoothProgressRef.current, targetP);
    const p = smoothProgressRef.current;

    smoothPointerRef.current.x +=
      (pointerRef.current.x - smoothPointerRef.current.x) * (1 - Math.exp(-dt * 4));
    smoothPointerRef.current.y +=
      (pointerRef.current.y - smoothPointerRef.current.y) * (1 - Math.exp(-dt * 4));

    // Perfect dead-center symmetry inside the giant enamel wheel
    if (rootGroupRef.current) {
      rootGroupRef.current.rotation.y = smoothPointerRef.current.x * 0.06;
      rootGroupRef.current.rotation.x = smoothPointerRef.current.y * 0.02;
    }

    // 0 -> 0.14: Wheel intro | 0.14 -> 0.66: All 7 slabs build BOTTOM TO TOP
    // 0.66 -> 0.80: Full 7-slab hold so every pillar is clearly visible
    // 0.80 -> 1.00: Wheel rotates 360° & zooms into Act 02
    const slabPhase = Math.max(0, Math.min(1, (p - 0.14) / 0.52));
    const seg = 1 / SLAB_LABELS.length;
    for (let i = 0; i < SLAB_LABELS.length; i++) {
      const grp = slabRefs.current[i];
      if (!grp) continue;

      // Bottom slab (i = 6: "A BETTER TOMORROW") enters first -> top (i = 0: "INNOVATION") locks last
      const assembleOrder = SLAB_LABELS.length - 1 - i;
      const start = assembleOrder * seg;
      const localRaw = (slabPhase - start) / seg;
      const localClamped = Math.max(0, Math.min(1, localRaw));
      const eased = easeOutQuint(localClamped);

      const entry = ENTRY_OFFSETS[i];
      const targetY = TOTAL_HEIGHT / 2 - i * SLAB_SPACING;
      const breath = localClamped > 0.98 ? Math.sin(t * 0.75 + i * 0.5) * 0.014 : 0;

      grp.position.set(
        entry.x * (1 - eased),
        targetY + entry.y * (1 - eased) + breath,
        entry.z * (1 - eased)
      );
      grp.rotation.set(0, entry.ry * (1 - eased), 0);

      const sc = Math.max(0.001, 0.92 + eased * 0.08);
      grp.scale.setScalar(sc);
      grp.visible = localClamped > 0.005;
    }
  });

  return (
    <group ref={rootGroupRef} position={[0, -0.35, 0]}>
      {SLAB_LABELS.map((entry, i) => (
        <group
          key={entry.title}
          ref={(el) => {
            slabRefs.current[i] = el;
          }}
        >
          {/* Original TAKSH_Single_Slab.glb with crisp architectural depth */}
          <group scale={[1.12, 0.78, 2.2]}>
            {slabMeshes[i].map((part, pIdx) => (
              <mesh
                key={pIdx}
                geometry={part.geometry}
                material={part.material}
              />
            ))}
          </group>

          {/* Crisp carved inscription (heading + core question) flush with front (+Z) face */}
          <mesh position={[0, 0, 0.405]}>
            <planeGeometry args={[4.6, 1.15]} />
            <meshStandardMaterial
              map={labelTextures[i].colorMap}
              normalMap={labelTextures[i].normalMap}
              normalScale={new THREE.Vector2(1.15, 1.15)}
              roughnessMap={labelTextures[i].roughnessMap}
              roughness={0.62}
              metalness={0.18}
              transparent
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface SevenSlabPillarProps {
  progressRef: React.MutableRefObject<number>;
}

export function SevenSlabPillar({ progressRef }: SevenSlabPillarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full relative">
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 28], fov: 36 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        {/* Sculpted raking gallery lighting to bring out stone & carved chisel depth */}
        <ambientLight intensity={0.58} color="#EAF2F6" />
        <directionalLight position={[12, 9, 9]} intensity={2.6} color="#FFFFFF" />
        <directionalLight position={[-10, 4, 5]} intensity={1.15} color="#A6D4E6" />
        <directionalLight position={[0, -6, 8]} intensity={0.5} color="#E6DFD2" />

        <Environment resolution={128} frames={1}>
          <Lightformer
            form="rect"
            intensity={1.5}
            position={[0, 10, 4]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[14, 8, 1]}
            color="#FFFFFF"
          />
          <Lightformer
            form="rect"
            intensity={1.2}
            position={[-10, 2, 3]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[10, 8, 1]}
            color="#CFE5EE"
          />
          <Lightformer
            form="rect"
            intensity={0.8}
            position={[10, 0, 2]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[8, 6, 1]}
            color="#EAE4D8"
          />
        </Environment>

        <Suspense fallback={null}>
          <PillarScene progressRef={progressRef} pointerRef={pointerRef} />
          <ContactShadows
            position={[0, -6.2, 0]}
            opacity={0.28}
            scale={14}
            blur={2.4}
            far={8}
            frames={1}
            resolution={256}
            color="#142B45"
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload("/TAKSH_Single_Slab.glb");
useTexture.preload("/textures/TCom_CarvedSandstoneWallA_header.jpg");
