"use client";

import Image from "next/image";
import { ArrowUpRight, X } from "lucide-react";
import { Competition } from "@/lib/taksh-data";

interface CompetitionModalProps {
  competition: Competition | null;
  onClose: () => void;
  onRegister: (name: string) => void;
}

export function CompetitionModal({
  competition,
  onClose,
  onRegister,
}: CompetitionModalProps) {
  if (!competition) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081321]/85 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label={`${competition.name} details`}
    >
      <div className="relative w-full max-w-2xl cold-glass rounded-3xl overflow-hidden border border-[#A6EDFF]/25 shadow-2xl text-[#EDF5FA]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 z-10 p-2 rounded-full border border-[#304D78] bg-[#081321]/80 text-[#83BBD4] hover:text-[#A6EDFF] hover:border-[#A6EDFF] cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid sm:grid-cols-12">
          <div className="sm:col-span-5 bg-[#081321]/90 relative min-h-[240px] flex flex-col justify-between border-b sm:border-b-0 sm:border-r border-[#304D78]/50 overflow-hidden">
            <div className="relative flex-1 min-h-[180px]">
              <Image
                src={competition.posterUrl}
                alt={`${competition.name} poster`}
                fill
                sizes="(max-width: 640px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#83BBD4]">
                Proposed Prize Pool
              </p>
              <p className="font-display text-2xl font-extrabold text-[#A6EDFF]">
                {competition.prize}
              </p>
            </div>
          </div>

          <div className="sm:col-span-7 p-6 sm:p-7 space-y-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#83BBD4]">
                {competition.index}
              </p>
              <h3 className="font-display text-3xl font-extrabold mt-1">
                {competition.name}
              </h3>
              <p className="text-sm text-[#83BBD4] mt-1">
                {competition.summary}
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#A6EDFF]">
                Round Structure
              </p>
              {competition.rounds.map((r) => (
                <div
                  key={r.step}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#081321]/60 border border-[#304D78]/60 text-xs"
                >
                  <span>
                    <span className="font-mono text-[#A6EDFF] mr-2">
                      {r.step}.
                    </span>
                    {r.title}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-[#83BBD4]">
                    {r.format}
                  </span>
                </div>
              ))}
            </div>

            <ul className="space-y-1.5 text-xs text-[#EDF5FA]/80 list-disc pl-4">
              {competition.rules.map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => {
                onClose();
                onRegister(competition.name);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#A6EDFF] hover:bg-[#EDF5FA] text-[#081321] font-bold text-xs uppercase tracking-widest py-3 transition-colors cursor-pointer"
            >
              <span>Register for {competition.name}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
