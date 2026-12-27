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

interface ManifestoFullscreenProps {
  onActiveChange?: (active: boolean) => void;
}

export function ManifestoFullscreen({
  onActiveChange,
}: ManifestoFullscreenProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const zoomStageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const playerBoxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isSeekingRef = useRef(false);
  const videoVisibleRef = useRef(false);
  const userPausedRef = useRef(false);
  const isFullscreenRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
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
      isFullscreenRef.current = active;
      setIsFullscreen(active);
      if (active) onActiveChange?.(true);
    };

    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
  }, [onActiveChange]);

  // Desktop-only pinned GSAP choreography (>= 768px)
  useEffect(() => {
    const section = sectionRef.current;
    const zoomStage = zoomStageRef.current;
    const title = titleRef.current;
    const videoWrap = videoWrapRef.current;
    if (!section || !zoomStage || !title || !videoWrap) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobile = window.innerWidth < 768;
    if (prefersReduced || isMobile) {
      gsap.set(zoomStage, { opacity: 1, scale: 1 });
      gsap.set(title, { opacity: 1, scale: 1 });
      gsap.set(videoWrap, { opacity: 1, scale: 1 });
      return;
    }

    const pauseVideo = () => {
      videoVisibleRef.current = false;
      const v = videoRef.current;
      if (v && !v.paused) v.pause();
      setPlaying(false);
    };

    const ctx = gsap.context(() => {
      // Entry zoom on dedicated outer wrapper so reverse scroll stays conflict-free
      gsap.fromTo(
        zoomStage,
        { scale: 0.76, opacity: 0.2 },
        {
          scale: 1,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "top top",
            scrub: true,
            refreshPriority: 6,
            invalidateOnRefresh: true,
          },
        }
      );

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=420%",
          pin: true,
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          refreshPriority: 5,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (isFullscreenRef.current) return;
            const isVideoOnScreen = self.progress >= 0.48 && self.progress < 0.995;
            if (isVideoOnScreen && !videoVisibleRef.current) {
              videoVisibleRef.current = true;
              const v = videoRef.current;
              if (v && !userPausedRef.current) {
                v.play().catch(() => {});
              }
            } else if (!isVideoOnScreen && videoVisibleRef.current) {
              pauseVideo();
            }
          },
          onEnter: () => {
            onActiveChange?.(true);
          },
          onEnterBack: (self) => {
            onActiveChange?.(true);
            if (isFullscreenRef.current) return;
            if (self.progress >= 0.48 && self.progress < 0.995) {
              videoVisibleRef.current = true;
              if (!userPausedRef.current) {
                videoRef.current?.play().catch(() => {});
              }
            } else {
              pauseVideo();
            }
          },
          onLeave: () => {
            if (isFullscreenRef.current) return;
            onActiveChange?.(false);
            pauseVideo();
          },
          onLeaveBack: () => {
            if (isFullscreenRef.current) return;
            onActiveChange?.(false);
            userPausedRef.current = false;
            pauseVideo();
          },
        },
      });

      // Phase 1 (0 -> 0.38): Hold "INDIA NEEDS FOUNDERS." full size
      tl.fromTo(
        title,
        { opacity: 1, scale: 1, y: 0 },
        { opacity: 1, scale: 1.03, y: 0, duration: 0.38, ease: "none" },
        0
      );

      // Phase 2 (0.38 -> 0.68): Slow fade & dissolve
      tl.to(
        title,
        { opacity: 0, scale: 1.09, y: -28, duration: 0.3, ease: "power1.inOut" },
        0.38
      );

      // Phase 3 (0.48 -> 0.80): Video expands smoothly into full screen
      tl.fromTo(
        videoWrap,
        { opacity: 0, scale: 0.8, y: 44 },
        { opacity: 1, scale: 1, y: 0, duration: 0.32, ease: "power2.out" },
        0.48
      );

      // Phase 4 (0.80 -> 1.00): Hold full screen
      tl.to(videoWrap, { opacity: 1, duration: 0.2 });
    }, section);

    return () => {
      onActiveChange?.(false);
      ctx.revert();
    };
  }, [onActiveChange]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      userPausedRef.current = false;
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      userPausedRef.current = true;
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
        const orientation = screen.orientation as ScreenOrientation & {
          lock?: (o: string) => Promise<void>;
        };
        if (orientation?.lock) {
          orientation.lock("landscape").catch(() => {});
        }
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
      className="relative md:h-[100svh] w-full overflow-hidden cold-sky-bg text-[#1B2A5A] py-14 md:py-0 px-5 md:px-0 border-b-2 border-[#142B45]"
    >
      {/* Mobile-only compact editorial header */}
      <div className="md:hidden text-center space-y-3 mb-8">
        <div className="inline-flex items-center gap-3">
          <span className="h-[1px] w-6 bg-[#142B45]/35" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#2B5B9E]">
            02 / TAKSH 2027 Film
          </span>
          <span className="h-[1px] w-6 bg-[#1B2A5A]/30" />
        </div>
        <h2 className="font-display text-4xl font-extrabold tracking-[-0.04em] leading-[0.95] text-[#1B2A5A]">
          INDIA NEEDS
          <br />
          <span className="text-[#2B5B9E]">FOUNDERS.</span>
        </h2>
        <p className="font-serif italic text-lg text-[#1B2A5A]/80">
          Apogee of Ambition — watch the summit film.
        </p>
      </div>

      {/* Desktop-only pinned "INDIA NEEDS FOUNDERS." screen */}
      <div
        ref={zoomStageRef}
        className="hidden md:flex absolute inset-0 z-10 items-center justify-center will-change-transform"
      >
        <div ref={titleRef} className="px-6 text-center will-change-transform">
          <h2 className="font-display text-8xl lg:text-[9.5rem] font-extrabold tracking-[-0.04em] leading-[0.88] text-[#1B2A5A] select-none">
            INDIA NEEDS
            <br />
            <span className="text-[#2B5B9E]">FOUNDERS.</span>
          </h2>
        </div>
      </div>

      {/* Video container: framed card on mobile, edge-to-edge pinned fullscreen on desktop */}
      <div
        ref={videoWrapRef}
        className="relative md:absolute md:inset-0 z-20 w-full md:h-full md:opacity-0 will-change-transform"
      >
        <div
          ref={playerBoxRef}
          className={`flex flex-col justify-center w-full h-full ${
            isFullscreen ? "bg-[#081321] w-screen h-screen" : "space-y-4 md:space-y-0"
          }`}
        >
          <div
            className={`relative w-full overflow-hidden bg-[#081321] ${
              isFullscreen
                ? "flex-1 flex items-center justify-center"
                : "aspect-video md:aspect-auto md:h-full border-2 border-[#142B45] shadow-[6px_6px_0px_#368B9E] md:border-0 md:shadow-none"
            }`}
          >
            <video
              ref={videoRef}
              src="/taksh-manifesto-web/taksh-manifesto-720p.webm"
              poster="/taksh-manifesto-web/poster-720p.jpg"
              loop
              muted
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
              className={`w-full h-full cursor-pointer ${
                isFullscreen ? "object-contain" : "object-cover"
              }`}
            />

            {!playing && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play film"
                className="absolute inset-0 flex items-center justify-center bg-[#081321]/25 cursor-pointer"
              >
                <span className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#A6EDFF] text-[#081321] border-2 border-[#142B45] shadow-[4px_4px_0px_#142B45] transition-transform active:scale-95">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </span>
              </button>
            )}
          </div>

          {/* Player controls: below frame on mobile, floating pill on desktop/fullscreen */}
          <div
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-2.5 text-[#EDF5FA] ${
              isFullscreen
                ? "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-2xl rounded-full bg-[#081321]/85 backdrop-blur-md border border-[#A6EDFF]/35 z-50"
                : "rounded-full bg-[#142B45] border-2 border-[#142B45] md:absolute md:bottom-[max(1.5rem,env(safe-area-inset-bottom))] md:left-1/2 md:-translate-x-1/2 md:w-[calc(100%-2rem)] md:max-w-2xl md:bg-[#081321]/85 md:backdrop-blur-md md:border md:border-[#A6EDFF]/35 md:shadow-2xl md:z-40"
            }`}
          >
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#A6EDFF] hover:bg-[#EDF5FA] text-[#081321] transition-colors cursor-pointer shrink-0"
              aria-label={playing ? "Pause film" : "Play film"}
            >
              {playing ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
            </button>

            <span className="font-mono text-[10px] sm:text-[11px] tabular-nums text-[#EDF5FA]/80 shrink-0 min-w-[30px]">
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
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#A6EDFF]/40 hover:border-[#A6EDFF] text-[#EDF5FA] transition-colors cursor-pointer shrink-0"
              aria-label={muted ? "Unmute film" : "Mute film"}
            >
              {muted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#A6EDFF]/40 hover:border-[#A6EDFF] text-[#EDF5FA] transition-colors cursor-pointer shrink-0"
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            >
              {isFullscreen ? (
                <Minimize className="w-4 h-4" />
              ) : (
                <Maximize className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
