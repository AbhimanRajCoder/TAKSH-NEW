"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

interface TakshashilaGlbCanvasProps {
  scrollY: number;
}

type LayerRole =
  | "clouds"
  | "birds"
  | "main"
  | "left"
  | "right"
  | "gate"
  | "doorLeft"
  | "doorRight"
  | "foreground";

export function TakshashilaGlbCanvas({ scrollY }: TakshashilaGlbCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(scrollY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    scrollRef.current = scrollY;
  }, [scrollY]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Strictly 2D Orthographic Camera matching Blender Ortho2DCam
    const aspect = container.clientWidth / container.clientHeight || 2400 / 980;
    const halfWidth = 15.5;
    const halfHeight = halfWidth / aspect;
    const camera = new THREE.OrthographicCamera(
      -halfWidth,
      halfWidth,
      halfHeight,
      -halfHeight,
      0.1,
      100
    );
    camera.position.set(0, 5.8, 30);
    camera.lookAt(0, 5.8, 0);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/");
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    // Single-ink woodblock/engraving outline style: clean celadon occlusion fill + crisp dark ink lines
    const occlusionFillMat = new THREE.MeshBasicMaterial({
      color: "#DDECEB",
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });

    const cloudFillMat = new THREE.MeshBasicMaterial({
      color: "#EBF3F1",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });

    // Crisp monochrome cold-ink architectural linework
    const primaryLineMat = new THREE.LineBasicMaterial({
      color: "#142B45",
      transparent: true,
      opacity: 0.92,
    });
    const accentLineMat = new THREE.LineBasicMaterial({
      color: "#142B45",
      transparent: true,
      opacity: 0.95,
    });
    const cobaltLineMat = new THREE.LineBasicMaterial({
      color: "#142B45",
      transparent: true,
      opacity: 0.88,
    });
    const softLineMat = new THREE.LineBasicMaterial({
      color: "#368B9E",
      transparent: true,
      opacity: 0.25,
    });

    interface LayerEntry {
      obj: THREE.Object3D;
      baseX: number;
      baseY: number;
      role: LayerRole;
    }
    const layerEntries: LayerEntry[] = [];
    const createdGeometries: THREE.BufferGeometry[] = [];
    let isDisposed = false;
    let rafId = 0;
    let smoothScroll = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPX = 0;
    let smoothPY = 0;

    const classifyMesh = (name: string): LayerRole => {
      const n = name.toLowerCase();
      if (n.includes("bird")) return "birds";
      if (n.includes("cloud") || n.includes("hill")) return "clouds";
      if (n.includes("door_left") || n.includes("door_panel_-")) return "doorLeft";
      if (n.includes("door_right") || n.includes("door_panel_0.")) return "doorRight";
      if (n.includes("gate")) return "gate";
      if (n.includes("left")) return "left";
      if (n.includes("right")) return "right";
      if (
        n.includes("path") ||
        n.includes("step") ||
        n.includes("trunk") ||
        n.includes("tree")
      ) {
        return "foreground";
      }
      return "main";
    };

    gltfLoader.load(
      "/models/takshashila-2d-illustration.glb",
      (gltf) => {
        if (isDisposed) return;
        const root = gltf.scene;
        const meshes: THREE.Mesh[] = [];

        root.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            meshes.push(child);
          }
        });

        for (const mesh of meshes) {
          const nameLower = mesh.name.toLowerCase();
          // Skip duplicate ink-extrusion meshes so lines stay single-stroke & ultra-sleek
          if (nameLower.endsWith("_ink")) {
            mesh.visible = false;
            continue;
          }

          const role = classifyMesh(mesh.name);
          mesh.material = role === "clouds" ? cloudFillMat : occlusionFillMat;

          // Build crisp architectural edge outlines
          const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 12);
          createdGeometries.push(edgesGeo);

          let lineMat = primaryLineMat;
          if (role === "clouds") lineMat = softLineMat;
          else if (role === "gate" || nameLower.includes("spire")) lineMat = accentLineMat;
          else if (role === "doorLeft" || role === "doorRight" || role === "birds") {
            lineMat = cobaltLineMat;
          }

          const lines = new THREE.LineSegments(edgesGeo, lineMat);
          lines.position.set(0, 0, 0.01);
          mesh.add(lines);

          layerEntries.push({
            obj: mesh,
            baseX: mesh.position.x,
            baseY: mesh.position.y,
            role,
          });
        }

        scene.add(root);
        setReady(true);
      },
      undefined,
      () => {
        // Fallback image stays visible if GLB fails
      }
    );

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const renderLoop = () => {
      if (isDisposed) return;
      rafId = requestAnimationFrame(renderLoop);

      // Skip GPU draw when scrolled well past the hero section
      if (window.scrollY > window.innerHeight * 1.45) return;

      const targetScroll = prefersReduced ? 0 : scrollRef.current;
      smoothScroll += (targetScroll - smoothScroll) * 0.1;
      smoothPX += (pointerX - smoothPX) * 0.06;
      smoothPY += (pointerY - smoothPY) * 0.06;

      const p = Math.min(1, smoothScroll / 340);

      // Subtle orthographic zoom-in as user scrolls ("entering Takshashila")
      camera.zoom = 1 + p * 0.065;
      camera.position.x = smoothPX * 0.24;
      camera.position.y = 5.8 - smoothPY * 0.14;
      camera.updateProjectionMatrix();

      for (const entry of layerEntries) {
        const { obj, baseX, baseY, role } = entry;
        switch (role) {
          case "clouds":
            obj.position.y = baseY - smoothScroll * 0.0035;
            obj.position.x = baseX + smoothPX * 0.15;
            break;
          case "birds":
            obj.position.y = baseY + p * 0.95;
            obj.position.x = baseX + p * 1.15;
            break;
          case "main":
            obj.position.y = baseY - smoothScroll * 0.007;
            break;
          case "left":
            obj.position.y = baseY - smoothScroll * 0.013;
            obj.position.x = baseX - p * 0.55;
            break;
          case "right":
            obj.position.y = baseY - smoothScroll * 0.013;
            obj.position.x = baseX + p * 0.55;
            break;
          case "gate":
            obj.position.y = baseY - smoothScroll * 0.017;
            break;
          case "doorLeft":
            obj.position.y = baseY - smoothScroll * 0.017;
            obj.position.x = baseX - p * 0.42;
            break;
          case "doorRight":
            obj.position.y = baseY - smoothScroll * 0.017;
            obj.position.x = baseX + p * 0.42;
            break;
          case "foreground":
            obj.position.y = baseY - smoothScroll * 0.023;
            break;
        }
      }

      renderer.render(scene, camera);
    };
    renderLoop();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 1;
      const a = w / h;
      const hh = halfWidth / a;
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.top = hh;
      camera.bottom = -hh;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", onPointerMove);
      createdGeometries.forEach((g) => g.dispose());
      occlusionFillMat.dispose();
      cloudFillMat.dispose();
      primaryLineMat.dispose();
      accentLineMat.dispose();
      cobaltLineMat.dispose();
      softLineMat.dispose();
      dracoLoader.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full aspect-[2400/980]">
      {!ready && (
        <Image
          src="/hero-layers/takshashila_hero_2d.png"
          alt="Ancient Takshashila University"
          fill
          priority
          className="object-contain object-bottom opacity-35"
        />
      )}
      <div
        ref={hostRef}
        className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
