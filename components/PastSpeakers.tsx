"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { PAST_SPEAKERS } from "@/lib/taksh-data";

const COLORS = [
  "bg-[#A6EDFF] text-[#142B45]",
  "bg-[#2B468B] text-white",
  "bg-[#A5AED9] text-[#142B45]",
  "bg-[#142B45] text-white",
  "bg-[#83BBD4] text-[#142B45]",
];

const ROWS = [PAST_SPEAKERS.slice(0, 6), PAST_SPEAKERS.slice(6)];

/** From xl up: two rows of narrow panels, one open in each. Below xl: one row to swipe, all in full colour. */
export function PastSpeakers() {
  const [openInRow, setOpenInRow] = useState([0, 3]);

  return (
    <div className="flex xl:flex-col gap-4 xl:gap-3 -mx-6 sm:-mx-10 xl:mx-0 px-6 sm:px-10 xl:px-0 pb-4 xl:pb-0 overflow-x-auto xl:overflow-visible snap-x snap-mandatory xl:snap-none scroll-px-6 sm:scroll-px-10 [scrollbar-width:thin] [scrollbar-color:#142B45_transparent]">
      {ROWS.map((row, rowIdx) => (
        <ul key={rowIdx} className="flex gap-4 xl:gap-3 shrink-0 xl:shrink">
          {row.map((speaker, idx) => {
            const isOpen = openInRow[rowIdx] === idx;
            const open = () =>
              setOpenInRow((prev) =>
                prev.map((value, i) => (i === rowIdx ? idx : value))
              );
            const color = COLORS[(idx + rowIdx * 2) % COLORS.length];
            return (
              <li
                key={speaker.name}
                className={`snap-start w-[72vw] max-w-72 xl:w-auto xl:max-w-none xl:min-w-0 xl:basis-0 transition-[flex-grow] duration-500 ease-out ${
                  isOpen ? "xl:grow-[3.4]" : "xl:grow"
                }`}
              >
                <a
                  href={speaker.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${speaker.name}, ${speaker.role}, ${speaker.org}. LinkedIn (opens in a new tab)`}
                  onPointerEnter={open}
                  onFocus={open}
                  className={`relative flex flex-col h-full border-2 border-[#142B45] overflow-hidden transition-shadow duration-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2B468B] ${color} ${
                    isOpen ? "xl:shadow-[6px_6px_0px_#368B9E]" : ""
                  }`}
                >
                  <div className="relative isolate h-72 xl:h-88 overflow-hidden">
                    <Image
                      src={speaker.photo}
                      alt=""
                      fill
                      sizes="(max-width: 1279px) 352px, 470px"
                      style={{ objectPosition: `${speaker.focus ?? "50%"} 20%` }}
                      className={`object-cover transition-[filter] duration-500 ${
                        isOpen ? "" : "xl:grayscale xl:contrast-110"
                      }`}
                    />
                    <div
                      className={`absolute inset-0 hidden xl:block mix-blend-color transition-opacity duration-500 ${color} ${
                        isOpen ? "opacity-0" : "opacity-100"
                      }`}
                    />
                  </div>

                  <div className="relative grow xl:h-28 xl:grow-0 border-t-2 border-[#142B45]">
                    {/* Fixed widths, so the text does not wrap again while the panel moves. */}
                    <div
                      className={`p-4 xl:absolute xl:inset-y-0 xl:left-0 xl:w-114 transition-opacity ${
                        isOpen
                          ? "xl:delay-200 xl:duration-300"
                          : "xl:opacity-0 xl:duration-100"
                      }`}
                    >
                      <h3 className="font-display text-xl xl:text-[1.375rem] font-extrabold leading-tight">
                        {speaker.name}
                      </h3>
                      <p className="mt-1 text-sm">{speaker.role}</p>
                      <p className="font-mono text-xs font-bold uppercase tracking-wider">
                        {speaker.org}
                      </p>
                    </div>
                    <div
                      className={`hidden xl:block absolute top-0 left-0 w-32 p-3 space-y-1 transition-opacity ${
                        isOpen ? "opacity-0 duration-100" : "delay-200 duration-300"
                      }`}
                    >
                      <p className="font-display text-sm font-bold leading-tight">
                        {speaker.name}
                      </p>
                      <p className="font-mono text-[11px] font-bold uppercase leading-tight">
                        {speaker.org}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`absolute top-3 right-3 grid place-items-center w-9 h-9 rounded-full bg-white text-[#142B45] border-2 border-[#142B45] transition-opacity duration-300 ${
                      isOpen ? "" : "xl:opacity-0"
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
