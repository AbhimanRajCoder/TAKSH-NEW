"use client";

import { useEffect, useRef, useState } from "react";
import { Trophy } from "lucide-react";

const EMPTY = "#27435F";
const CROWD = ["#A6EDFF", "#A5AED9", "#368B9E", "#EDF5FA", "#83BBD4"];

/** Seven curved rows of seats around the stage, with two aisles. */
const SEATS = Array.from({ length: 7 }, (_, row) => {
  const radius = 142 + row * 26;
  const count = Math.round((Math.PI * radius) / 24);
  return Array.from({ length: count }, (_, i) => {
    const degrees = ((i + 0.5) * 180) / count;
    const angle = (degrees * Math.PI) / 180;
    const pick = (i * 7 + row * 11) % 13;
    return {
      degrees,
      row,
      // Rounded, so the server and the browser write the same text.
      x: (320 - radius * Math.cos(angle)).toFixed(1),
      y: (312 - radius * Math.sin(angle)).toFixed(1),
      turn: (degrees - 90).toFixed(1),
      color: pick < 7 ? CROWD[pick % CROWD.length] : EMPTY,
    };
  });
})
  .flat()
  .filter(({ degrees }) => Math.abs(Math.abs(degrees - 90) - 32) > 3);

export function ArenaStage() {
  const arenaRef = useRef<HTMLDivElement>(null);
  const [filled, setFilled] = useState(false);

  // The crowd arrives once, when the arena is on screen.
  useEffect(() => {
    if (!arenaRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setFilled(true);
        observer.disconnect();
      },
      { threshold: 0.4 }
    );
    observer.observe(arenaRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="grid lg:grid-cols-2 items-center gap-10 lg:gap-6 bg-[#142B45] text-[#EDF5FA] shadow-[6px_6px_0px_#368B9E] sm:shadow-[10px_10px_0px_#368B9E] px-5 pt-8 sm:px-12 sm:pt-12 lg:pt-8 overflow-hidden">
      <div className="min-w-0 space-y-5 lg:pb-8">
        <span className="inline-block font-mono text-xs sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] px-3 py-1 bg-[#A6EDFF] text-[#142B45]">
          03 / THE ARENA
        </span>
        <h2 className="font-display text-[clamp(2rem,9.5vw,3.75rem)] lg:text-[clamp(2.75rem,4.5vw,3.75rem)] font-extrabold tracking-[-0.03em] leading-[0.98]">
          Ideas are meant to be{" "}
          <span className="text-[#A6EDFF]">tested.</span>
        </h2>
        <p className="font-mono text-xs uppercase tracking-wider text-[#83BBD4]">
          Register on Unstop · Finals at NST Pune
        </p>
        <span className="inline-block -rotate-3 px-3 py-1.5 bg-[#A5AED9] text-[#142B45] font-mono text-xs font-bold uppercase tracking-wider sticker-cut-ink">
          BUILD &gt; TALK
        </span>
      </div>

      <div ref={arenaRef} className="relative min-w-0 w-full max-w-xl mx-auto">
        <svg viewBox="0 0 640 312" aria-hidden="true" className="block w-full">
          {SEATS.map((seat, idx) => (
            <rect
              key={idx}
              x={-8}
              y={-8}
              width={16}
              height={16}
              transform={`translate(${seat.x} ${seat.y}) rotate(${seat.turn})`}
              className="arena-seat"
              style={{
                fill: filled ? seat.color : EMPTY,
                transitionDelay: `${seat.row * 130 + (idx % 9) * 40}ms`,
              }}
            />
          ))}
        </svg>
        <div className="absolute inset-x-0 bottom-[5.75rem] sm:bottom-28 flex justify-center pointer-events-none">
          <Trophy
            className="w-10 h-10 sm:w-20 sm:h-20 text-[#A6EDFF]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>
        {/* The podium. It covers the ends of the front rows. */}
        <div className="relative w-fit mx-auto -mt-3 sm:-mt-5 bg-[#A6EDFF] text-[#142B45] px-4 sm:px-10 pt-4 pb-5 text-center">
          <p className="font-mono text-xs font-bold uppercase tracking-wider">
            Proposed total prize pool
          </p>
          <p className="font-display text-[min(7.5vw,1.875rem)] sm:text-4xl font-extrabold">
            ₹90,000
          </p>
        </div>
      </div>
    </div>
  );
}
