"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { FaqItem } from "@/lib/taksh-data";

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-[#142B45] pb-4">
        <div>
          <p className="font-mono text-xs sm:text-[11px] uppercase tracking-[0.18em] text-[#368B9E] font-bold mb-2">
            Logistics &amp; Details
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#142B45]">
            FAQ
          </h2>
        </div>
        <span className="font-mono text-xs text-[#2B468B]">
          Preview data · subject to final confirmation
        </span>
      </div>

      <div className="border-2 border-[#142B45] divide-y-2 divide-[#142B45] bg-[#EBF3F1] shadow-[6px_6px_0px_#142B45]">
        {items.map((item, idx) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
                className={`w-full text-left px-4 sm:px-6 py-5 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                  isOpen
                    ? "bg-[#CFE5E5]/65 text-[#142B45]"
                    : "hover:bg-[#CFE5E5]/35 text-[#142B45]"
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-mono text-xs font-bold text-[#368B9E] shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="font-display text-lg sm:text-xl font-bold leading-snug">
                    {item.question}
                  </span>
                </div>

                <span className="w-8 h-8 rounded-full border-2 border-[#142B45] bg-[#A6EDFF] flex items-center justify-center shrink-0 text-[#142B45]">
                  {isOpen ? (
                    <Minus className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </span>
              </button>

              {isOpen && (
                <div className="px-4 sm:px-6 pb-6 pt-3 sm:pl-16 text-sm sm:text-base text-[#142B45]/85 leading-relaxed max-w-3xl">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
