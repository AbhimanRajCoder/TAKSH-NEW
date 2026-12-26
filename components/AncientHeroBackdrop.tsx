"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";

interface BackdropSceneProps {
  progressRef: React.MutableRefObject<number>;
}

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

function BackdropScene({ progressRef }: BackdropSceneProps) {
  const { scene: cloudSrc } = useGLTF("/models/hero/ancient-cloud-bank.glb");
  const { scene: pillarSrc } = useGLTF("/models/hero/ancient-stone-pillar.glb");
  const { scene: ridgeSrc } = useGLTF("/models/hero/glacial-mountain-ridge.glb");
  const { scene: toranaSrc } = useGLTF("/models/hero/ancient-torana-arch.glb");
  const { scene: plinthSrc } = useGLTF("/models/hero/stepwell-plinth.glb");

  const cloudRefs = useRef<(THREE.Group | null)[]>([]);
  const pillarLRef = useRef<THREE.Group>(null);
  const pillarRRef = useRef<THREE.Group>(null);
  const toranaRef = useRef<THREE.Group>(null);
  const ridgeRef = useRef<THREE.Group>(null);
  const plinthRef = useRef<THREE.Group>(null);

  const cloudClones = useMemo(
    () => [
      cloudSrc.clone(true),
      cloudSrc.clone(true),
      cloudSrc.clone(true),
      cloudSrc.clone(true),
    ],
    [cloudSrc]
  );
  const pillarL = useMemo(() => pillarSrc.clone(true), [pillarSrc]);
  const pillarR = useMemo(() => pillarSrc.clone(true), [pillarSrc]);

  const smoothP = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const target = Math.max(0, Math.min(1, progressRef.current));
    smoothP.current += (target - smoothP.current) * (1 - Math.exp(-dt * 6));
    const e = easeOutQuint(smoothP.current);

    // 4 independent clouds parting across the full hero width on scroll
    const cloudConfigs = [
      { bx: -9.5, by: 4.4, dx: -2.8, dy: 0.6 },
      { bx: 8.8, by: 4.8, dx: 2.8, dy: 0.5 },
      { bx: -11.0, by: -1.8, dx: -2.0, dy: -0.9 },
      { bx: 10.6, by: -2.1, dx: 2.2, dy: -0.8 },
    ];
    cloudConfigs.forEach((c, i) => {
      const grp = cloudRefs.current[i];
      if (!grp) return;
      grp.position.x = c.bx + c.dx * e + Math.sin(t * 0.25 + i) * 0.22;
      grp.position.y = c.by + c.dy * e + Math.cos(t * 0.2 + i) * 0.08;
    });

    // Distant flanking ancient pillars rise gently on scroll
    if (pillarLRef.current) {
      pillarLRef.current.position.y = -6.8 + e * 1.4;
      pillarLRef.current.position.x = -12.6 - e * 0.8;
    }
    if (pillarRRef.current) {
      pillarRRef.current.position.y = -7.2 + e * 1.6;
      pillarRRef.current.position.x = 12.8 + e * 0.8;
    }

    // Center-back torana arch gently reveals behind the composition
    if (toranaRef.current) {
      toranaRef.current.position.y = -6.4 + e * 1.8;
    }

    // Glacial mountain ridge slow depth sink
    if (ridgeRef.current) {
      ridgeRef.current.position.y = -5.6 - e * 0.9;
    }

    // Stepwell plinth anchors the lower edge
    if (plinthRef.current) {
      plinthRef.current.position.y = -7.1 + e * 0.95;
    }
  });

  return (
    <group>
      {/* Clouds */}
      <group
        ref={(el) => {
          cloudRefs.current[0] = el;
        }}
        position={[-9.5, 4.4, -3]}
        scale={1.35}
      >
        <primitive object={cloudClones[0]} />
      </group>
      <group
        ref={(el) => {
          cloudRefs.current[1] = el;
        }}
        position={[8.8, 4.8, -4]}
        scale={1.2}
      >
        <primitive object={cloudClones[1]} />
      </group>
      <group
        ref={(el) => {
          cloudRefs.current[2] = el;
        }}
        position={[-11.0, -1.8, -2]}
        scale={1.55}
      >
        <primitive object={cloudClones[2]} />
      </group>
      <group
        ref={(el) => {
          cloudRefs.current[3] = el;
        }}
        position={[10.6, -2.1, -2.5]}
        scale={1.45}
      >
        <primitive object={cloudClones[3]} />
      </group>

      {/* Distant flanking carved pillars */}
      <group ref={pillarLRef} position={[-12.6, -6.8, -5]} scale={1.05}>
        <primitive object={pillarL} />
      </group>
      <group ref={pillarRRef} position={[12.8, -7.2, -5.5]} scale={0.95}>
        <primitive object={pillarR} />
      </group>

      {/* Subtle distant torana arch spanning the background */}
      <group ref={toranaRef} position={[0, -6.4, -7.5]} scale={1.3}>
        <primitive object={toranaSrc} />
      </group>

      {/* Wide Himalayan glacial horizon ridge */}
      <group ref={ridgeRef} position={[0, -5.6, -9]} scale={[1.45, 1.15, 1]}>
        <primitive object={ridgeSrc} />
      </group>

      {/* Lower stepped ancient stone plinth */}
      <group ref={plinthRef} position={[0, -7.1, -4]} scale={1.2}>
        <primitive object={plinthSrc} />
      </group>
    </group>
  );
}

interface AncientHeroBackdropProps {
  progressRef: React.MutableRefObject<number>;
}

export function AncientHeroBackdrop({ progressRef }: AncientHeroBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden opacity-75"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 18], fov: 44 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <ambientLight intensity={0.95} color="#EAF3F8" />
        <directionalLight position={[10, 12, 10]} intensity={1.3} color="#FFFFFF" />
        <directionalLight position={[-10, 4, 6]} intensity={0.85} color="#A8D4E6" />
        <Environment resolution={64} frames={1}>
          <Lightformer
            form="rect"
            intensity={1.1}
            position={[0, 10, 4]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[18, 10, 1]}
            color="#FFFFFF"
          />
        </Environment>
        <Suspense fallback={null}>
          <BackdropScene progressRef={progressRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload("/models/hero/ancient-cloud-bank.glb");
useGLTF.preload("/models/hero/ancient-stone-pillar.glb");
useGLTF.preload("/models/hero/glacial-mountain-ridge.glb");
useGLTF.preload("/models/hero/ancient-torana-arch.glb");
useGLTF.preload("/models/hero/stepwell-plinth.glb");
