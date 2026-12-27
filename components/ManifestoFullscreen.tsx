"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export function ManifestoFullscreen() {
  const playerBoxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isSeekingRef = useRef(false);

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
      setIsFullscreen(Boolean(fsEl));
    };

    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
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
    const box = playerBoxRef.current;
    const v = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!box || !v) return;

    try {
      const fsEl =
        document.fullscreenElement ||
        (document as unknown as { webkitFullscreenElement?: Element })
          .webkitFullscreenElement;

      if (fsEl) {
        await document.exitFullscreen();
      } else if (box.requestFullscreen) {
        await box.requestFullscreen();
        // Attempt landscape lock when supported (mobile Chrome / Android)
        const orientation = screen.orientation as ScreenOrientation & {
          lock?: (o: string) => Promise<void>;
        };
        if (orientation?.lock) {
          orientation.lock("landscape").catch(() => {});
        }
      } else if (v.webkitEnterFullscreen) {
        // iOS Safari fallback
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
      id="awakening"
      className="relative w-full bg-[#EBF3F1] cold-riso-light text-[#142B45] py-14 sm:py-24 px-5 sm:px-10 border-b-2 border-[#142B45]"
    >
      <div className="max-w-5xl mx-auto space-y-8 sm:space-y-12">
        {/* Refined Editorial Heading */}
        <div className="text-center space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-3">
            <span className="h-[1px] w-6 sm:w-10 bg-[#142B45]/35" />
            <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#368B9E]">
              02 / TAKSH 2027 Film
            </span>
            <span className="h-[1px] w-6 sm:w-10 bg-[#142B45]/35" />
          </div>

          <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-[-0.04em] leading-[0.95] text-[#142B45]">
            INDIA NEEDS
            <br className="sm:hidden" />{" "}
            <span className="text-[#368B9E]">FOUNDERS.</span>
          </h2>

          <p className="font-serif italic text-lg sm:text-2xl text-[#2B468B] max-w-md mx-auto">
            Apogee of Ambition — watch the summit film.
          </p>
        </div>

        {/* Fullscreen-capable Framed Video + Controls */}
        <div
          ref={playerBoxRef}
          className={`flex flex-col justify-center ${
            isFullscreen ? "bg-[#081321] w-screen h-screen p-0" : "space-y-4"
          }`}
        >
          <div
            className={`relative w-full overflow-hidden bg-[#081321] ${
              isFullscreen
                ? "flex-1 flex items-center justify-center"
                : "aspect-video border-2 border-[#142B45] shadow-[6px_6px_0px_#368B9E] sm:shadow-[10px_10px_0px_#368B9E]"
            }`}
          >
            <video
              ref={videoRef}
              src="/taksh-manifesto%20copy.webm"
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

            {/* Subtle Center Play Overlay when paused */}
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

          {/* Clean Control Bar with Play, Seek, Mute & Fullscreen */}
          <div
            className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-2.5 text-[#EDF5FA] ${
              isFullscreen
                ? "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-2xl rounded-full bg-[#081321]/85 backdrop-blur-md border border-[#A6EDFF]/35 z-50"
                : "rounded-full bg-[#142B45] border-2 border-[#142B45]"
            }`}
          >
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#A6EDFF] hover:bg-[#EDF5FA] text-[#081321] transition-colors cursor-pointer shrink-0"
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
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#A6EDFF]/40 hover:border-[#A6EDFF] text-[#EDF5FA] transition-colors cursor-pointer shrink-0"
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
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#A6EDFF]/40 hover:border-[#A6EDFF] text-[#EDF5FA] transition-colors cursor-pointer shrink-0"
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
