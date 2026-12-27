"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Pause, Play, Volume2, VolumeX, X } from "lucide-react";

interface OriginRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function ManifestoScreen() {
  const inlineUnitRef = useRef<HTMLDivElement>(null);
  const inlineVideoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const theaterUnitRef = useRef<HTMLDivElement>(null);
  const fullVideoRef = useRef<HTMLVideoElement>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [originRect, setOriginRect] = useState<OriginRect | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  const openFullscreen = () => {
    const el = inlineUnitRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      setOriginRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
      });
    }
    setPlaying(true);
    setMuted(false);
    setIsFullscreen(true);
  };

  const closeFullscreen = () => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (fullVideoRef.current) {
      fullVideoRef.current.pause();
    }

    if (prefersReduced || !overlayRef.current || !theaterUnitRef.current) {
      setIsFullscreen(false);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => setIsFullscreen(false),
    });

    tl.to(theaterUnitRef.current, {
      scale: 0.92,
      opacity: 0,
      duration: 0.28,
      ease: "power2.in",
    }).to(
      overlayRef.current,
      {
        opacity: 0,
        duration: 0.22,
        ease: "power2.out",
      },
      "-=0.12"
    );
  };

  const togglePlay = () => {
    const v = fullVideoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = fullVideoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = fullVideoRef.current;
    if (!v || !v.duration) return;
    const pct = Number(e.target.value);
    v.currentTime = (pct / 100) * v.duration;
    setProgress(pct);
  };

  useEffect(() => {
    if (!isFullscreen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeFullscreen();
      if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (fullVideoRef.current) {
      if (inlineVideoRef.current) {
        fullVideoRef.current.currentTime = inlineVideoRef.current.currentTime;
      }
      fullVideoRef.current.muted = false;
      fullVideoRef.current.play().catch(() => {});
    }

    if (!prefersReduced && overlayRef.current && theaterUnitRef.current) {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.35, ease: "power2.out" }
      );

      if (originRect) {
        const targetRect = theaterUnitRef.current.getBoundingClientRect();
        const dx = originRect.left - targetRect.left;
        const dy = originRect.top - targetRect.top;
        const sx = originRect.width / (targetRect.width || 1);
        const sy = originRect.height / (targetRect.height || 1);

        gsap.fromTo(
          theaterUnitRef.current,
          {
            x: dx,
            y: dy,
            scaleX: sx,
            scaleY: sy,
            transformOrigin: "top left",
          },
          {
            x: 0,
            y: 0,
            scaleX: 1,
            scaleY: 1,
            duration: 0.72,
            ease: "expo.out",
          }
        );
      } else {
        gsap.fromTo(
          theaterUnitRef.current,
          { scale: 0.85, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.55, ease: "expo.out" }
        );
      }
    }

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen, originRect]);

  return (
    <>
      {/* Clean Inline Framed Video */}
      <div
        ref={inlineUnitRef}
        onClick={openFullscreen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openFullscreen();
          }
        }}
        aria-label="Open TAKSH 2027 film in fullscreen"
        className="relative w-full aspect-[1920/1280] select-none cursor-pointer"
      >
        <div
          className="absolute overflow-hidden bg-[#142B45]"
          style={{
            left: "17.25%",
            width: "65.5%",
            top: "26.2%",
            height: "56.8%",
          }}
        >
          <video
            ref={inlineVideoRef}
            src="/taksh-manifesto-web/taksh-manifesto-720p.webm"
            poster="/taksh-manifesto-web/poster-720p.jpg"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        </div>

        <Image
          src="/hero-layers/taksh_manifesto_frame_cold.png"
          alt="TAKSH 2027 Heritage Projection Screen"
          fill
          priority
          className="pointer-events-none object-contain z-10"
        />
      </div>

      {/* GSAP Fullscreen Cinema Overlay — Custom Controls Only */}
      {isFullscreen && (
        <div
          ref={overlayRef}
          onClick={closeFullscreen}
          className="fixed inset-0 z-50 bg-[#081321]/94 backdrop-blur-xl flex items-center justify-center p-3 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="TAKSH 2027 Cinematic Film"
        >
          <button
            type="button"
            onClick={closeFullscreen}
            className="fixed top-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full border border-[#A6EDFF]/40 bg-[#142B45]/90 hover:bg-[#A6EDFF] hover:text-[#081321] text-[#EDF5FA] px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
            aria-label="Close fullscreen video"
          >
            <span>Close</span>
            <X className="w-4 h-4" />
          </button>

          {/* Expanded Frame + Video + Custom Controls */}
          <div
            ref={theaterUnitRef}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl max-h-[90vh] aspect-[1920/1280] select-none"
          >
            <div
              className="absolute overflow-hidden bg-black z-20 rounded-md"
              style={{
                left: "18.2%",
                width: "63.6%",
                top: "27.6%",
                height: "54.0%",
              }}
            >
              <video
                ref={fullVideoRef}
                src="/taksh-manifesto-web/taksh-manifesto-720p.webm"
            poster="/taksh-manifesto-web/poster-720p.jpg"
                playsInline
                onClick={togglePlay}
                onTimeUpdate={() => {
                  const v = fullVideoRef.current;
                  if (v && v.duration) {
                    setProgress((v.currentTime / v.duration) * 100);
                  }
                }}
                onEnded={() => setPlaying(false)}
                className="w-full h-full object-contain cursor-pointer"
              />
            </div>

            <Image
              src="/hero-layers/taksh_manifesto_frame_cold.png"
              alt="TAKSH 2027 Heritage Projection Screen"
              fill
              priority
              className="pointer-events-none object-contain z-30"
            />

            {/* Custom Cold-Theme Controls Bar (z-40 above frame so never blocked) */}
            <div
              className="absolute z-40 flex items-center gap-3 px-4 py-2 rounded-full bg-[#142B45]/92 backdrop-blur-md border border-[#A6EDFF]/40 text-[#EDF5FA] shadow-lg"
              style={{
                left: "21%",
                right: "21%",
                bottom: "11%",
              }}
            >
              <button
                type="button"
                onClick={togglePlay}
                className="p-1.5 rounded-full bg-[#A6EDFF] text-[#081321] hover:bg-[#EDF5FA] transition-colors cursor-pointer shrink-0"
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
              </button>

              <input
                type="range"
                min={0}
                max={100}
                step={0.1}
                value={progress}
                onChange={handleSeek}
                aria-label="Seek video"
                className="flex-1 h-1.5 accent-[#A6EDFF] cursor-pointer"
              />

              <button
                type="button"
                onClick={toggleMute}
                className="p-1.5 rounded-full border border-[#A6EDFF]/35 hover:border-[#A6EDFF] text-[#EDF5FA] transition-colors cursor-pointer shrink-0"
                aria-label={muted ? "Unmute" : "Mute"}
              >
                {muted ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
