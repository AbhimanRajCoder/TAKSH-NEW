"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface TakshFooterProps {
  onRegister: () => void;
}

export function TakshFooter({ onRegister }: TakshFooterProps) {
  return (
    <footer className="relative bg-[#142C45] text-[#EEF5F0] cold-riso-dark border-t-2 border-[#142C45] overflow-hidden">
      {/* Main 3-column editorial footer */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 pt-16 pb-12 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Brand Identity */}
        <div className="md:col-span-5 space-y-4">
          <Link href="/" className="inline-block">
            <Image
              src="/TAKSH_WEB_DESIGN_KIT/02_full_lockup_horizontal/lockup_transparent_white.svg"
              alt="TAKSH 2027"
              width={1490}
              height={420}
              className="h-7 w-auto"
            />
          </Link>
          <p className="font-serif italic text-2xl text-[#9DE8F5] leading-snug">
            Apogee of Ambition
          </p>
          <p className="text-sm text-[#EEF5F0]/75 max-w-sm leading-relaxed">
            The flagship E-Summit organised by Shark Sphere at Newton School of
            Technology, Pune — bringing together founders, investors, and
            student builders.
          </p>
        </div>

        {/* Center: Explore */}
        <div className="md:col-span-3 space-y-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#9DE8F5]">
            Explore
          </p>
          <ul className="space-y-2.5 text-sm text-[#EEF5F0]/80">
            {[
              { label: "Home", href: "#arrival" },
              { label: "Manifesto", href: "#awakening" },
              { label: "Speakers", href: "#experiences" },
              { label: "The Arena", href: "#competitions" },
              { label: "Summit Agenda", href: "#agenda" },
            ].map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-block hover:text-[#9DE8F5] hover:translate-x-1 transition-all duration-200"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Competitions & Info */}
        <div className="md:col-span-4 space-y-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#9DE8F5]">
            Competitions &amp; Info
          </p>
          <ul className="space-y-2.5 text-sm text-[#EEF5F0]/80">
            <li>
              <Link
                href="/events/ventureforge"
                className="inline-flex items-center gap-1.5 hover:text-[#9DE8F5] hover:translate-x-1 transition-all duration-200"
              >
                <span>VentureForge</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#9DE8F5]" />
              </Link>
            </li>
            <li>
              <Link
                href="/events/brandstorm"
                className="inline-flex items-center gap-1.5 hover:text-[#9DE8F5] hover:translate-x-1 transition-all duration-200"
              >
                <span>BrandStorm</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#9DE8F5]" />
              </Link>
            </li>
            <li className="text-[#EEF5F0]/65 pt-1">
              29 January 2027 · Newton School of Technology, Pune
            </li>
            <li className="pt-2">
              <button
                type="button"
                onClick={onRegister}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#9DE8F5] hover:bg-[#EEF5F0] text-[#142C45] font-mono text-xs font-bold uppercase tracking-[0.14em] px-5 py-2.5 transition-colors cursor-pointer"
              >
                <span>Register Now</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="relative z-10 border-t border-[#9DE8F5]/20">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#EEF5F0]/65">
          <span>© 2027 TAKSH E-Summit · All rights reserved</span>
          <span>Organised by Shark Sphere · NST Pune</span>
        </div>
      </div>
    </footer>
  );
}
