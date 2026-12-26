"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Volume2, VolumeX } from "lucide-react";

interface VoxelHeritageLayerProps {
  progressRef: React.MutableRefObject<number>;
  portalProgressRef?: React.MutableRefObject<number>;
  heroContentRef?: React.RefObject<HTMLDivElement | null>;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// High-bass monolith stone impact + subtle low resonance when each slab locks in
function playSlabChime(audioCtx: AudioContext, slabIndex: number) {
  const now = audioCtx.currentTime;
  // Slightly rising bass tuning as the pillar builds from bottom to top
  const pitchLift = 1 + slabIndex * 0.045;

  const compressor = audioCtx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-10, now);
  compressor.knee.setValueAtTime(12, now);
  compressor.ratio.setValueAtTime(4, now);
  compressor.attack.setValueAtTime(0.005, now);
  compressor.release.setValueAtTime(0.18, now);
  compressor.connect(audioCtx.destination);

  // 1. Deep sub-bass boom (115Hz -> 36Hz)
  const subOsc = audioCtx.createOscillator();
  const subGain = audioCtx.createGain();
  subOsc.type = "sine";
  subOsc.frequency.setValueAtTime(115 * pitchLift, now);
  subOsc.frequency.exponentialRampToValueAtTime(36 * pitchLift, now + 0.42);
  subGain.gain.setValueAtTime(0.0001, now);
  subGain.gain.linearRampToValueAtTime(0.42, now + 0.018);
  subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
  subOsc.connect(subGain);
  subGain.connect(compressor);
  subOsc.start(now);
  subOsc.stop(now + 1.1);

  // 2. Warm chest-thump body (low-passed triangle)
  const bodyOsc = audioCtx.createOscillator();
  const bodyFilter = audioCtx.createBiquadFilter();
  const bodyGain = audioCtx.createGain();
  bodyOsc.type = "triangle";
  bodyOsc.frequency.setValueAtTime(86 * pitchLift, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(42 * pitchLift, now + 0.28);
  bodyFilter.type = "lowpass";
  bodyFilter.frequency.setValueAtTime(190, now);
  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(0.28, now + 0.012);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
  bodyOsc.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(compressor);
  bodyOsc.start(now);
  bodyOsc.stop(now + 0.56);

  // 3. Heavy stone-on-stone thud noise burst
  const bufferLen = Math.floor(audioCtx.sampleRate * 0.24);
  const noiseBuffer = audioCtx.createBuffer(1, bufferLen, audioCtx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferLen; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferLen * 0.28));
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = noiseBuffer;
  const noiseFilter = audioCtx.createBiquadFilter();
  noiseFilter.type = "lowpass";
  noiseFilter.frequency.setValueAtTime(340, now);
  noiseFilter.frequency.exponentialRampToValueAtTime(85, now + 0.22);
  const noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.22, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(compressor);
  noise.start(now);

  // 4. Subtle dark harmonic ring underneath
  const ringFreqs = [130.81, 146.83, 164.81, 196.0, 220.0, 261.63, 293.66];
  const ringOsc = audioCtx.createOscillator();
  const ringGain = audioCtx.createGain();
  ringOsc.type = "sine";
  ringOsc.frequency.setValueAtTime(ringFreqs[slabIndex % ringFreqs.length], now);
  ringGain.gain.setValueAtTime(0.0001, now);
  ringGain.gain.linearRampToValueAtTime(0.045, now + 0.03);
  ringGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
  ringOsc.connect(ringGain);
  ringGain.connect(compressor);
  ringOsc.start(now);
  ringOsc.stop(now + 0.95);
}

export function VoxelHeritageLayer({
  progressRef,
  portalProgressRef,
  heroContentRef,
}: VoxelHeritageLayerProps) {
  const ringRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastSlabRef = useRef(-1);
  const [soundOn, setSoundOn] = useState(false);
  const soundOnRef = useRef(false);

  useEffect(() => {
    soundOnRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    // Unlock Web Audio on first user gesture
    const unlock = () => {
      if (!audioCtxRef.current && typeof window !== "undefined") {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtor) {
          audioCtxRef.current = new AudioCtor();
        }
      }
      if (audioCtxRef.current?.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("click", unlock, { passive: true });
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("wheel", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let smoothP = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const target = prefersReduced
        ? 1
        : Math.max(0, Math.min(1, progressRef.current));
      // Stay frame-locked with Lenis & SevenSlabPillar (no extra smoothing lag)
      smoothP = Math.max(smoothP, target);

      // 0 -> 0.14: Wheel intro | 0.14 -> 0.66: Slabs lock bottom-to-top
      // 0.66 -> 0.80: Full 7-pillar hold | 0.80 -> 1.00: Live 360° wheel rotation + zoom into Section 2
      const introT = Math.max(0, Math.min(1, smoothP / 0.14));
      const slabPhase = Math.max(0, Math.min(1, (smoothP - 0.14) / 0.52));
      const rawPortal = portalProgressRef
        ? Math.max(0, Math.min(1, portalProgressRef.current))
        : Math.max(0, Math.min(1, (smoothP - 0.8) / 0.2));
      const portalT = prefersReduced ? 0 : easeInOutCubic(rawPortal);

      const rot = introT * 90 + slabPhase * 90 + portalT * 360;
      const baseScale = 0.88 + introT * 0.14;
      const sc = baseScale + Math.pow(portalT, 1.65) * 2.4;
      const ringOpacity = Math.max(0.15, 0.95 - Math.max(0, portalT - 0.45) * 1.45);

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(-50%, -50%, 0) rotate(${rot}deg) scale(${sc})`;
        ringRef.current.style.opacity = String(ringOpacity);
      }

      if (heroContentRef?.current) {
        // Keep the 7-slab pillar and branding strictly locked in place inside the viewport
        // (never scaling outward off-screen on forward or reverse scroll)
        const contentOpacity = Math.max(0, 1 - Math.max(0, portalT - 0.35) * 1.54);
        heroContentRef.current.style.transform = "translate3d(0, 0, 0) scale(1)";
        heroContentRef.current.style.opacity = String(contentOpacity);
      }

      // Compute which slab (0..6) has locked during slabPhase
      const activeSlab = Math.min(6, Math.floor(slabPhase * 7));

      if (slabPhase > 0.02 && activeSlab > lastSlabRef.current) {
        lastSlabRef.current = activeSlab;
        if (
          soundOnRef.current &&
          audioCtxRef.current &&
          audioCtxRef.current.state === "running"
        ) {
          playSlabChime(audioCtxRef.current, activeSlab);
        }
      }

      if (readoutRef.current) {
        readoutRef.current.textContent =
          smoothP < 0.14
            ? "ALIGNING"
            : rawPortal > 0.02
              ? "ENTERING"
              : smoothP >= 0.66
                ? "07 / 07"
                : `0${activeSlab + 1} / 07`;
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${Math.max(0.06, smoothP)})`;
      }
    };

    tick();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("click", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("wheel", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [progressRef, portalProgressRef, heroContentRef]);

  return (
    <div
      aria-hidden="false"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {/* Giant cold-themed enamel wheel centered cleanly behind the 7-slab pillar */}
      <div
        ref={ringRef}
        className="absolute top-1/2 left-1/2 lg:left-[26%] w-[520px] sm:w-[700px] lg:w-[820px] aspect-square will-change-transform opacity-95"
        style={{ transform: "translate(-50%, -50%)" }}
      >
        <Image
          src="/TAKSH-Enamel-Ring-Cold.png"
          alt=""
          fill
          sizes="(max-width: 640px) 520px, (max-width: 1024px) 700px, 820px"
          priority
          className="object-contain"
        />
      </div>

      {/* Bottom assembly telemetry strip + sound toggle */}
      <div className="absolute bottom-7 left-6 sm:left-10 right-6 sm:right-10 flex items-center justify-between gap-6 font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A6730]">
        <div className="flex items-center gap-3">
          <span>Assembly</span>
          <span ref={readoutRef} className="text-[#132B45] font-bold">
            ALIGNING
          </span>
          <div className="hidden sm:block w-28 h-[2px] bg-[#9E7C44]/20 overflow-hidden">
            <div
              ref={barRef}
              className="h-full w-full bg-gradient-to-r from-[#132B45] to-[#368B9E] origin-left"
              style={{ transform: "scaleX(0.06)" }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSoundOn((prev) => !prev)}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#9E7C44]/40 bg-[#EFF4F6]/80 hover:border-[#132B45] text-[#132B45] transition-colors cursor-pointer"
          aria-label={soundOn ? "Mute chime sound" : "Enable chime sound"}
        >
          {soundOn ? (
            <Volume2 className="w-3.5 h-3.5 text-[#368B9E]" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-[#8A6730]" />
          )}
          <span className="hidden sm:inline">{soundOn ? "Sound On" : "Muted"}</span>
        </button>

        <span className="text-[#132B45]">Scroll ↓</span>
      </div>
    </div>
  );
}
