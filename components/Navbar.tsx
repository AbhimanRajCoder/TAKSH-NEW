"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RegisterNowLink } from "@/components/RegisterNowLink";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface NavbarProps {
  hidden?: boolean;
}

const NAV_LINKS = [
  { label: "Manifesto", href: "/#awakening" },
  { label: "Speakers", href: "/#past-speakers" },
  { label: "Arena", href: "/#competitions" },
  { label: "Agenda", href: "/#agenda" },
  { label: "Events", href: "/events" },
  { label: "Sponsors", href: "/sponsors" },
];

export function Navbar({ hidden = false }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <header
      aria-hidden={hidden}
      className={`fixed top-[max(0.75rem,env(safe-area-inset-top))] left-0 right-0 z-40 px-4 sm:px-6 transition-all duration-300 ease-out ${
        hidden
          ? "-translate-y-24 opacity-0 pointer-events-none"
          : "opacity-100 pointer-events-none"
      }`}
    >
      <div
        className={`max-w-5xl mx-auto rounded-full bg-[#EBF3F1]/92 backdrop-blur-md border-2 border-[#142B45] shadow-[4px_4px_0px_#142B45] px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4 ${
          hidden ? "pointer-events-none" : "pointer-events-auto"
        }`}
      >
        <Link href="/#arrival" className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
          <Image
            src="/TAKSH_WEB_DESIGN_KIT/02_full_lockup_horizontal/lockup_transparent_black.svg"
            alt="TAKSH"
            width={1490}
            height={420}
            priority
            className="h-5 sm:h-7 w-auto"
          />
          <span className="hidden sm:inline-block font-mono text-[9px] font-bold uppercase tracking-[0.16em] rounded-full px-2 py-0.5 bg-[#A6EDFF] border border-[#142B45] text-[#142B45]">
            2027
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-mono text-xs sm:text-[10px] font-bold uppercase tracking-[0.14em] text-[#142B45]/80 hover:text-[#368B9E] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <RegisterNowLink
            className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-[#142B45] hover:bg-[#368B9E] text-[#EDF5FA] text-xs sm:text-[10px] font-mono font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] min-h-10 sm:min-h-0 px-3 sm:px-4 py-2 transition-colors"
          >
            <span>Register</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </RegisterNowLink>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#142B45] text-[#142B45] cursor-pointer"
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden fixed inset-0 bg-[#142B45]/25 backdrop-blur-[2px] -z-10 pointer-events-auto"
          />
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden max-w-5xl mx-auto mt-2 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-2xl px-5 py-4 flex flex-col gap-1 border-2 border-[#142B45] bg-[#EBF3F1] shadow-[4px_4px_0px_#142B45] pointer-events-auto"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-[#142B45] py-3 border-b border-[#142B45]/10 last:border-b-0"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </>
      )}
    </header>
  );
}
