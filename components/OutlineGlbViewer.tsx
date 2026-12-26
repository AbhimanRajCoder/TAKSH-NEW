"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

interface OutlineGlbViewerProps {
  modelUrl: string;
  lineColor?: string;
  fillColor?: string;
  fillOpacity?: number;
  rotateSpeed?: number;
  cameraYaw?: number;
  cameraPitch?: number;
  edgeThreshold?: number;
  assembleProgress?: number; // 0..1 for modular-tower assembly
  solidMode?: boolean; // render filled/shaded colors instead of outline
  tintPalette?: string[]; // optional cold palette applied across solid meshes
  textureUrl?: string; // optional image texture mapped onto solid meshes
  zoom?: number;
  className?: string;
}

export function OutlineGlbViewer({
  modelUrl,
  lineColor = "#A6EDFF",
  fillColor = "#0C1B2E",
  fillOpacity = 0.85,
  rotateSpeed = 0.18,
  cameraYaw = 0.45,
  cameraPitch = 0.25,
  edgeThreshold = 15,
  assembleProgress,
  solidMode = false,
  tintPalette,
  textureUrl,
  zoom = 1,
  className = "",
}: OutlineGlbViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const assembleRef = useRef(assembleProgress);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    assembleRef.current = assembleProgress;
  }, [assembleProgress]);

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
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const aspect = container.clientWidth / (container.clientHeight || 1);
    const camera = new THREE.PerspectiveCamera(36, aspect, 0.1, 500);

    if (solidMode) {
      const hemi = new THREE.HemisphereLight("#EDF5FA", "#142B45", 1.6);
      scene.add(hemi);
      const key = new THREE.DirectionalLight("#FFFFFF", 2.2);
      key.position.set(5, 8, 7);
      scene.add(key);
      const rim = new THREE.DirectionalLight("#A6EDFF", 1.4);
      rim.position.set(-6, 4, -5);
      scene.add(rim);
    }

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/");
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const occlusionMat = new THREE.MeshBasicMaterial({
      color: fillColor,
      transparent: fillOpacity < 1,
      opacity: fillOpacity,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });

    const lineMat = new THREE.LineBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: 0.88,
    });

    const pivot = new THREE.Group();
    scene.add(pivot);

    const createdGeos: THREE.BufferGeometry[] = [];
    const createdMats: THREE.Material[] = [];
    const createdTextures: THREE.Texture[] = [];
    const modularParts: {
      obj: THREE.Object3D;
      basePos: THREE.Vector3;
      offset: THREE.Vector3;
    }[] = [];

    let loadedTex: THREE.Texture | null = null;
    if (solidMode && textureUrl) {
      const texLoader = new THREE.TextureLoader();
      loadedTex = texLoader.load(textureUrl);
      loadedTex.colorSpace = THREE.SRGBColorSpace;
      loadedTex.wrapS = THREE.RepeatWrapping;
      loadedTex.wrapT = THREE.RepeatWrapping;
      loadedTex.anisotropy = 8;
      createdTextures.push(loadedTex);
    }

    let isDisposed = false;
    let isVisible = true;
    let rafId = 0;

    gltfLoader.load(
      modelUrl,
      (gltf) => {
        if (isDisposed) return;
        const root = gltf.scene;

        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;

        root.position.sub(center);

        const meshes: THREE.Mesh[] = [];
        root.traverse((child) => {
          if (child instanceof THREE.Mesh) meshes.push(child);
        });

        meshes.forEach((mesh, idx) => {
          if (solidMode) {
            if (loadedTex) {
              // Ensure meshes without UVs get clean normalized planar UVs
              const posAttr = mesh.geometry.attributes.position;
              if (posAttr && !mesh.geometry.attributes.uv) {
                const uvs = new Float32Array(posAttr.count * 2);
                const minX = box.min.x;
                const spanX = Math.max(0.001, box.max.x - box.min.x);
                const minY = box.min.y;
                const spanY = Math.max(0.001, box.max.y - box.min.y);
                for (let i = 0; i < posAttr.count; i++) {
                  uvs[i * 2] = (posAttr.getX(i) - minX) / spanX;
                  uvs[i * 2 + 1] = (posAttr.getY(i) - minY) / spanY;
                }
                mesh.geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
              }
              const m = new THREE.MeshStandardMaterial({
                map: loadedTex,
                roughness: 0.42,
                metalness: 0.12,
                side: THREE.DoubleSide,
              });
              createdMats.push(m);
              mesh.material = m;
            } else if (tintPalette && tintPalette.length > 0) {
              const colorHex = tintPalette[idx % tintPalette.length];
              const m = new THREE.MeshStandardMaterial({
                color: colorHex,
                roughness: 0.38,
                metalness: 0.15,
                side: THREE.DoubleSide,
              });
              createdMats.push(m);
              mesh.material = m;
            } else if (mesh.material instanceof THREE.Material) {
              mesh.material.side = THREE.DoubleSide;
            }
          } else {
            mesh.material = occlusionMat;
            const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, edgeThreshold);
            createdGeos.push(edgesGeo);
            const lines = new THREE.LineSegments(edgesGeo, lineMat);
            mesh.add(lines);
          }

          if (assembleRef.current !== undefined) {
            modularParts.push({
              obj: mesh,
              basePos: mesh.position.clone(),
              offset: new THREE.Vector3(
                Math.sin(idx * 1.7) * maxDim * 0.25,
                (idx % 4) * maxDim * 0.14 + maxDim * 0.08,
                Math.cos(idx * 1.3) * maxDim * 0.25
              ),
            });
          }
        });

        pivot.add(root);
        pivot.rotation.y = cameraYaw;
        pivot.rotation.x = cameraPitch;

        const dist = (maxDim * 1.85) / Math.max(0.2, zoom);
        camera.position.set(0, 0, dist);
        camera.lookAt(0, 0, 0);
        setLoaded(true);
      },
      undefined,
      () => {}
    );

    let lastTime = performance.now();
    const animate = () => {
      if (isDisposed || !isVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReduced && rotateSpeed !== 0) {
        pivot.rotation.y += dt * rotateSpeed;
      }

      if (assembleRef.current !== undefined && modularParts.length > 0) {
        const factor = 1 - Math.min(1, Math.max(0, assembleRef.current));
        for (const part of modularParts) {
          part.obj.position.set(
            part.basePos.x + part.offset.x * factor,
            part.basePos.y + part.offset.y * factor,
            part.basePos.z + part.offset.z * factor
          );
        }
      }

      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && rafId === 0 && !isDisposed) {
          lastTime = performance.now();
          animate();
        }
      },
      { rootMargin: "120px" }
    );
    observer.observe(container);
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      isDisposed = true;
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      createdGeos.forEach((g) => g.dispose());
      createdMats.forEach((m) => m.dispose());
      createdTextures.forEach((t) => t.dispose());
      occlusionMat.dispose();
      lineMat.dispose();
      dracoLoader.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [
    modelUrl,
    lineColor,
    fillColor,
    fillOpacity,
    rotateSpeed,
    cameraYaw,
    cameraPitch,
    edgeThreshold,
    solidMode,
    tintPalette,
    textureUrl,
    zoom,
  ]);

  return (
    <div
      ref={hostRef}
      className={`w-full h-full transition-opacity duration-700 ${
        loaded ? "opacity-100" : "opacity-0"
      } ${className}`}
    />
  );
}
