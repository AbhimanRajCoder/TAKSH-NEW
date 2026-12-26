"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface ManifestoFullscreenProps {
  onActiveChange?: (active: boolean) => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export function ManifestoFullscreen({
  onActiveChange,
}: ManifestoFullscreenProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const zoomStageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const isSeekingRef = useRef(false);
  const videoVisibleRef = useRef(false);
  const userPausedRef = useRef(false);

  // Sync metadata duration even if the video loaded before hydration
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.readyState >= 1 && Number.isFinite(v.duration) && v.duration > 0) {
      queueMicrotask(() => setDuration(v.duration));
    }
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const zoomStage = zoomStageRef.current;
    const title = titleRef.current;
    const videoWrap = videoWrapRef.current;
    if (!section || !zoomStage || !title || !videoWrap) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      gsap.set(zoomStage, { opacity: 1, scale: 1 });
      gsap.set(title, { opacity: 1, scale: 1 });
      gsap.set(videoWrap, { opacity: 1, scale: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      // Entry zoom on dedicated outer wrapper so it NEVER conflicts with titleRef forward/reverse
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

      const pauseVideo = () => {
        videoVisibleRef.current = false;
        const v = videoRef.current;
        if (v && !v.paused) {
          v.pause();
        }
        setPlaying(false);
      };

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
            // Video only becomes visible at progress >= 0.48 (after "INDIA NEEDS FOUNDERS." fades)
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
            // Do NOT play here: "INDIA NEEDS FOUNDERS." is on screen from 0 -> 0.48
          },
          onEnterBack: (self) => {
            onActiveChange?.(true);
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
            onActiveChange?.(false);
            pauseVideo();
          },
          onLeaveBack: () => {
            onActiveChange?.(false);
            userPausedRef.current = false;
            pauseVideo();
          },
        },
      });

      // Phase 1 (0 -> 0.38): Hold "INDIA NEEDS FOUNDERS." big, crisp, and fully visible
      tl.fromTo(
        title,
        { opacity: 1, scale: 1, y: 0 },
        { opacity: 1, scale: 1.03, y: 0, duration: 0.38, ease: "none" },
        0
      );

      // Phase 2 (0.38 -> 0.68): Slow, graceful fade & scale dissolve
      tl.to(
        title,
        { opacity: 0, scale: 1.09, y: -28, duration: 0.3, ease: "power1.inOut" },
        0.38
      );

      // Phase 3 (0.48 -> 0.80): Video expands smoothly into full screen (GPU-only)
      tl.fromTo(
        videoWrap,
        {
          opacity: 0,
          scale: 0.8,
          y: 44,
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.32,
          ease: "power2.out",
        },
        0.48
      );

      // Phase 4 (0.80 -> 1.00): Hold cleanly full-screen before gliding into the next section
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

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const total = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : duration;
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
      className="relative h-screen w-full overflow-hidden bg-[#EBF3F1] text-[#142B45] border-b-2 border-[#142B45]"
    >
      {/* Only headline: "INDIA NEEDS FOUNDERS" (outer zoomStage avoids GSAP reverse conflict) */}
      <div
        ref={zoomStageRef}
        className="absolute inset-0 z-10 flex items-center justify-center will-change-transform"
      >
        <div
          ref={titleRef}
          className="px-6 text-center will-change-transform"
        >
          <h2 className="font-display text-6xl sm:text-8xl lg:text-[9.5rem] font-extrabold tracking-[-0.04em] leading-[0.88] text-[#142B45] select-none">
            INDIA NEEDS
            <br />
            <span className="text-[#368B9E]">FOUNDERS.</span>
          </h2>
        </div>
      </div>

      {/* Full-screen cinematic video expanding smoothly on scroll */}
      <div
        ref={videoWrapRef}
        className="absolute inset-0 z-20 overflow-hidden bg-[#081321] will-change-transform"
        style={{ opacity: 0 }}
      >
        <video
          ref={videoRef}
          src="/taksh-manifesto%20copy.webm"
          loop
          muted
          playsInline
          preload="auto"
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
          className="w-full h-full object-cover cursor-pointer"
        />

        {/* Custom Cold-Theme Fullscreen Player Controls */}
        <div
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#081321]/85 backdrop-blur-md border border-[#A6EDFF]/35 text-[#EDF5FA] shadow-2xl"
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

          <span className="font-mono text-[11px] tabular-nums text-[#EDF5FA]/80 shrink-0 min-w-[34px]">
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
            className="flex-1 h-1.5 accent-[#A6EDFF] cursor-pointer"
          />

          <span className="font-mono text-[11px] tabular-nums text-[#EDF5FA]/65 shrink-0 min-w-[34px] text-right">
            {formatTime(duration)}
          </span>

          <button
            type="button"
            onClick={toggleMute}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#A6EDFF]/35 hover:border-[#A6EDFF] text-[#EDF5FA] transition-colors cursor-pointer shrink-0"
            aria-label={muted ? "Unmute film" : "Mute film"}
          >
            {muted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
