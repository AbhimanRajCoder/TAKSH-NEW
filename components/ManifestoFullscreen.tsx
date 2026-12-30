"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

const INDIC_GLYPHS = [
  "अ", "आ", "इ", "ई", "उ", "ऊ", "ऋ", "ए", "ऐ", "ओ",
  "क", "ख", "ग", "घ", "च", "छ", "ज", "झ", "ट", "ठ",
  "त", "थ", "द", "ध", "न", "प", "फ", "ब", "भ", "म",
  "य", "र", "ल", "व", "श", "ष", "स", "ह", "क्ष", "त्र",
  "अ", "क", "त", "न", "म", "य", "र", "व", "श", "स",
  "आ", "ग", "द", "प", "ह", "उ", "ज", "ब", "ल", "ज्ञ",
];

interface ManifestoFullscreenProps {
  onActiveChange?: (active: boolean) => void;
}

export function ManifestoFullscreen({
  onActiveChange,
}: ManifestoFullscreenProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const leftCardRef = useRef<HTMLDivElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isSeekingRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.readyState >= 1 && Number.isFinite(v.duration) && v.duration > 0) {
      queueMicrotask(() => setDuration(v.duration));
    }

    const onFsChange = () => {
      const fsEl =
        document.fullscreenElement ||
        (document as unknown as { webkitFullscreenElement?: Element })
          .webkitFullscreenElement;
      const active = Boolean(fsEl);
      setIsFullscreen(active);
      onActiveChange?.(active);
    };

    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
      onActiveChange?.(false);
    };
  }, [onActiveChange]);

  // Scroll-triggered split entrance for left card & right video
  useEffect(() => {
    const section = sectionRef.current;
    const leftCard = leftCardRef.current;
    const rightCard = rightCardRef.current;
    if (!section || !leftCard || !rightCard) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { isDesktop } = context.conditions as {
          isDesktop: boolean;
          isMobile: boolean;
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            once: true,
          },
        });

        if (isDesktop) {
          tl.fromTo(
            leftCard,
            { x: -28, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.7, ease: "power3.out" }
          ).fromTo(
            rightCard,
            { x: 28, scale: 0.97, opacity: 0 },
            { x: 0, scale: 1, opacity: 1, duration: 0.75, ease: "power3.out" },
            "-=0.55"
          );
        } else {
          tl.fromTo(
            leftCard,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: "power2.out" }
          ).fromTo(
            rightCard,
            { y: 24, scale: 0.98, opacity: 0 },
            { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: "power2.out" },
            "-=0.4"
          );
        }
      }
    );

    return () => mm.revert();
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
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
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const toggleFullscreen = async () => {
    const v = videoRef.current as
      | (HTMLVideoElement & {
          requestFullscreen?: () => Promise<void>;
          webkitEnterFullscreen?: () => void;
        })
      | null;
    if (!v) return;

    try {
      const fsEl =
        document.fullscreenElement ||
        (document as unknown as { webkitFullscreenElement?: Element })
          .webkitFullscreenElement;

      if (fsEl) {
        await document.exitFullscreen();
      } else if (v.requestFullscreen) {
        await v.requestFullscreen();
      } else if (v.webkitEnterFullscreen) {
        v.webkitEnterFullscreen();
      }
    } catch {
      if (v.webkitEnterFullscreen) {
        v.webkitEnterFullscreen();
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const total =
      Number.isFinite(v.duration) && v.duration > 0 ? v.duration : duration;
    if (!total) return;
    const next = (Number(e.target.value) / 100) * total;
    v.currentTime = next;
    setCurrentTime(next);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <section
      ref={sectionRef}
      id="awakening"
      className="relative w-full overflow-hidden bg-[#EDF5FA] cold-riso-light text-[#142B45] py-8 sm:py-12 lg:py-14 px-4 sm:px-8 lg:px-12 border-b-2 border-[#142B45]"
    >
      {/* Ambient soft gradient glows in background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#A6EDFF]/30 blur-3xl animate-ambient-drift"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 w-72 h-72 sm:w-[28rem] sm:h-[28rem] rounded-full bg-[#83BBD4]/25 blur-3xl animate-ambient-drift"
        style={{ animationDelay: "-7s" }}
      />

      {/* Subtle Indic script margin textures (edge rails on desktop, top/bottom whispers on mobile) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none grid grid-cols-10 sm:hidden gap-2 absolute top-2 inset-x-4 text-[10px] leading-none text-[#142B45]/[0.08] font-mono overflow-hidden"
      >
        {INDIC_GLYPHS.slice(0, 10).map((char, idx) => (
          <span
            key={`m-${idx}`}
            style={{ animationDelay: `${idx * 0.35}s` }}
            className="flex items-center justify-center animate-glyph-breathe"
          >
            {char}
          </span>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden xl:grid grid-cols-5 gap-2.5 absolute inset-y-6 left-2 w-24 text-[11px] leading-none text-[#142B45]/[0.1] font-mono overflow-hidden"
      >
        {INDIC_GLYPHS.map((char, idx) => (
          <span
            key={`l-${idx}`}
            style={{ animationDelay: `${(idx % 10) * 0.45}s` }}
            className="flex items-center justify-center animate-glyph-breathe"
          >
            {char}
          </span>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden xl:grid grid-cols-5 gap-2.5 absolute inset-y-6 right-2 w-24 text-[11px] leading-none text-[#142B45]/[0.1] font-mono overflow-hidden"
      >
        {INDIC_GLYPHS.map((char, idx) => (
          <span
            key={`r-${idx}`}
            style={{ animationDelay: `${((idx + 5) % 10) * 0.45}s` }}
            className="flex items-center justify-center animate-glyph-breathe"
          >
            {char}
          </span>
        ))}
      </div>

      {/* Full-section two-column layout: Info Card (left) + 16:9 Video (right) */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
          {/* Left Card: India Needs Founders */}
          <div
            ref={leftCardRef}
            className="lg:col-span-4 rounded-2xl sm:rounded-3xl bg-white/95 backdrop-blur-sm border border-[#142B45]/12 p-5 sm:p-7 lg:p-9 flex flex-col justify-between shadow-[0_2px_20px_rgba(20,43,69,0.04)] will-change-transform"
          >
            <div className="space-y-3 sm:space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.25rem] font-extrabold tracking-[-0.03em] leading-[1.08] text-[#142B45]">
                India Needs Founders
              </h2>
              <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#142B45]/75">
                From campus dorms to category-defining companies, a new
                generation of builders is ready to shape what comes next. Watch
                the TAKSH 2027 film.
              </p>
            </div>

            <div className="mt-5 pt-4 sm:mt-8 sm:pt-5 border-t border-[#142B45]/10 flex items-center justify-between font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#142B45]/55">
              <span>TAKSH 2027</span>
              <span>NST Pune</span>
            </div>
          </div>

          {/* Right Card: Video Player */}
          <div
            ref={rightCardRef}
            className="lg:col-span-8 relative group rounded-2xl sm:rounded-3xl overflow-hidden bg-[#081321] border border-[#142B45]/12 aspect-video shadow-[0_2px_20px_rgba(20,43,69,0.06)] will-change-transform"
          >
            <video
              ref={videoRef}
              src="/taksh-manifesto-web/taksh-manifesto-720p.webm"
              poster="/taksh-manifesto-web/poster-720p.jpg"
              loop
              muted={muted}
              playsInline
              preload="metadata"
              onClick={togglePlay}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              onDurationChange={(e) => {
                if (Number.isFinite(e.currentTarget.duration)) {
                  setDuration(e.currentTarget.duration);
                }
              }}
              onTimeUpdate={(e) => {
                if (!isSeekingRef.current) {
                  setCurrentTime(e.currentTarget.currentTime);
                }
              }}
              className={`w-full h-full cursor-pointer transition-transform duration-500 ease-out ${
                isFullscreen ? "object-contain" : "object-cover group-hover:scale-[1.015]"
              }`}
            />

            {/* Centered Play Button overlay when paused */}
            {!playing && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play film"
                className="absolute inset-0 flex items-center justify-center bg-[#081321]/15 transition-colors hover:bg-[#081321]/25 cursor-pointer"
              >
                <span className="relative inline-flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/35 animate-ping"
                  />
                  <span className="relative inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#142B45]/60 backdrop-blur-sm text-white transition-transform group-hover:scale-105 active:scale-95">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </span>
                </span>
              </button>
            )}

            {/* Floating Player Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-4 py-1.5 sm:py-2 text-[#EDF5FA] transition-opacity duration-200 ${
                playing
                  ? "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100"
                  : "opacity-0 pointer-events-none sm:pointer-events-auto sm:opacity-100"
              } ${
                isFullscreen
                  ? "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-2xl rounded-full bg-[#081321]/85 backdrop-blur-md border border-white/15 z-50"
                  : "absolute bottom-2.5 sm:bottom-4 left-2.5 right-2.5 sm:left-4 sm:right-4 rounded-full bg-[#081321]/80 backdrop-blur-md border border-white/15 z-20"
              }`}
            >
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white text-[#081321] hover:bg-[#A6EDFF] transition-colors cursor-pointer shrink-0"
                aria-label={playing ? "Pause film" : "Play film"}
              >
                {playing ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                )}
              </button>

              <span className="font-mono text-[11px] tabular-nums text-[#EDF5FA]/80 shrink-0 min-w-[30px]">
                {formatTime(currentTime)}
              </span>

              <input
                type="range"
                min={0}
                max={100}
                step={0.1}
                value={progress}
                onPointerDown={() => {
                  isSeekingRef.current = true;
                }}
                onPointerUp={() => {
                  isSeekingRef.current = false;
                }}
                onChange={handleSeek}
                aria-label="Seek video"
                className="flex-1 min-w-0 h-1.5 accent-[#A6EDFF] cursor-pointer"
              />

              <span className="hidden sm:inline font-mono text-[11px] tabular-nums text-[#EDF5FA]/65 shrink-0 min-w-[34px] text-right">
                {formatTime(duration)}
              </span>

              <button
                type="button"
                onClick={toggleMute}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-white/20 hover:border-white/50 text-[#EDF5FA] transition-colors cursor-pointer shrink-0"
                aria-label={muted ? "Unmute film" : "Mute film"}
              >
                {muted ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFullscreen();
                }}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-white/20 hover:border-white/50 text-[#EDF5FA] transition-colors cursor-pointer shrink-0"
                aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              >
                {isFullscreen ? (
                  <Minimize className="w-3.5 h-3.5" />
                ) : (
                  <Maximize className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
