"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { OutlineGlbViewer } from "@/components/OutlineGlbViewer";
import { ManifestoFullscreen } from "@/components/ManifestoFullscreen";
import { SmoothScroll } from "@/components/SmoothScroll";
import { TakshFooter } from "@/components/TakshFooter";
import { EventCard } from "@/components/EventCard";
import { ColdAtmosphere } from "@/components/ColdAtmosphere";
import { ColdMarqueeTicker } from "@/components/ColdMarqueeTicker";
import { FaqAccordion } from "@/components/FaqAccordion";
import { SevenSlabPillar } from "@/components/SevenSlabPillar";
import { VoxelHeritageLayer } from "@/components/VoxelHeritageLayer";

gsap.registerPlugin(ScrollTrigger);
import {
  AGENDA_ITEMS,
  ECOSYSTEM_SPEAKERS,
  FAQ_ITEMS,
  FEATURED_SPEAKER,
  PAST_SPEAKERS,
} from "@/lib/taksh-data";
import type { TakshEvent } from "@/lib/events";

const LOTUS_PALETTE = [
  "#A6EDFF",
  "#83BBD4",
  "#A5AED9",
  "#2B468B",
  "#142B45",
  "#EDF5FA",
];

export function HomePage({ events }: { events: TakshEvent[] }) {
  const [activeSpeakerIdx, setActiveSpeakerIdx] = useState(0);
  const [hideNav, setHideNav] = useState(false);

  const heroSectionRef = useRef<HTMLElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const pillarProgressRef = useRef<number>(0);
  const portalProgressRef = useRef<number>(0);

  useEffect(() => {
    const section = heroSectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        isMobileOrReduced:
          "(max-width: 767px), (prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { isDesktop } = context.conditions as {
          isDesktop: boolean;
          isMobileOrReduced: boolean;
        };

        if (!isDesktop) {
          pillarProgressRef.current = 1;
          portalProgressRef.current = 0;
          return;
        }

        ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "+=420%",
          pin: true,
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          refreshPriority: 10,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const clamped = Math.max(0, Math.min(1, self.progress));
            // One-way latch for the 7-slab assembly (never un-builds on reverse scroll)
            if (clamped > pillarProgressRef.current) {
              pillarProgressRef.current = clamped;
            }
            // Live progress for the 80%->100% wheel zoom transition into Section 2
            portalProgressRef.current = Math.max(
              0,
              Math.min(1, (clamped - 0.8) / 0.2)
            );
          },
          onLeave: () => {
            pillarProgressRef.current = 1;
            portalProgressRef.current = 1;
          },
          onEnterBack: () => {
            pillarProgressRef.current = 1;
          },
          onLeaveBack: () => {
            portalProgressRef.current = 0;
          },
        });
      }
    );

    // Ensure child ScrollTriggers recalculate reliably even on cached loads / back-navigation
    const handleRefresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    const refreshId = window.requestAnimationFrame(handleRefresh);
    const timerId = window.setTimeout(() => {
      handleRefresh();
      // The pinned sections add height after the browser jumps to a link such as /#agenda from another page.
      const target = document.getElementById(window.location.hash.slice(1));
      if (!target) return;
      if (window.__takshLenis) {
        window.__takshLenis.scrollTo(target, { immediate: true, force: true });
      } else {
        target.scrollIntoView();
      }
    }, 300);
    window.addEventListener("load", handleRefresh);

    return () => {
      window.cancelAnimationFrame(refreshId);
      window.clearTimeout(timerId);
      window.removeEventListener("load", handleRefresh);
      mm.revert();
    };
  }, []);

  const activeSpeaker =
    ECOSYSTEM_SPEAKERS[activeSpeakerIdx] ?? ECOSYSTEM_SPEAKERS[0];

  return (
    <div className="min-h-screen bg-[#EBF3F1] text-[#142B45] relative overflow-x-clip">
      <SmoothScroll />
      <ColdAtmosphere />
      <Navbar hidden={hideNav} />

      {/* ============================================================
          ACT 01 — THE ARRIVAL (Seven-Slab Scroll-Driven Pillar + Branding)
      ============================================================ */}
      <section
        ref={heroSectionRef}
        id="arrival"
        className="relative min-h-[100svh] w-full overflow-hidden cold-sky-bg text-[#1B2A5A] flex items-center pt-24 pb-12"
      >
        <div
          ref={heroContentRef}
          className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 grid lg:grid-cols-12 gap-10 lg:gap-20 xl:gap-28 items-center will-change-transform"
        >
          {/* RIGHT SIDE — Monumental Seven-Slab 3D Pillar + Concentric Enamel Wheel */}
          <div className="hidden md:flex lg:col-span-6 w-full h-[64vh] lg:h-[90vh] relative items-center justify-center order-2 lg:order-2">
            <VoxelHeritageLayer
              part="ring"
              progressRef={pillarProgressRef}
              portalProgressRef={portalProgressRef}
            />
            <div className="relative z-10 w-full h-full">
              <SevenSlabPillar progressRef={pillarProgressRef} />
            </div>
          </div>

          {/* LEFT SIDE — TAKSH 1.0 Event Branding */}
          <div className="lg:col-span-6 flex justify-center lg:justify-start lg:pr-8 xl:pr-14 order-1 lg:order-1">
            <div className="w-full max-w-xl flex flex-col items-center text-center">
              {/* 1. Presents line */}
              <p className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#368B9E] mb-4">
                Newton School of Technology Presents
              </p>

              {/* 2. TAKSH 1.0 Logo */}
              <div className="w-full max-w-[240px] sm:max-w-[440px] mb-4">
                <Image
                  src="/TAKSH_WEB_DESIGN_KIT/02_full_lockup_horizontal/lockup_transparent_black.svg"
                  alt="TAKSH 1.0"
                  width={1490}
                  height={420}
                  priority
                  className="w-full h-auto block mx-auto"
                />
              </div>

              {/* 3. Tagline */}
              <h1 className="font-serif italic text-3xl sm:text-5xl font-normal tracking-[-0.01em] text-[#142B45] leading-tight">
                Apogee of Ambition
              </h1>

              {/* Full-width divider */}
              <div className="w-full h-[2px] bg-[#142B45]/25 my-6" />

              {/* 4 & 5. Event Details */}
              <div className="space-y-1.5">
                <p className="font-mono text-xs sm:text-sm font-bold tracking-[0.18em] uppercase text-[#142B45]">
                  Flagship E-Summit <span className="text-[#368B9E] mx-1.5">|</span> Pune 2027
                </p>
                <p className="font-mono text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#2B468B]">
                  January 2027 <span className="text-[#368B9E] mx-1.5">|</span> Pune
                </p>
              </div>

              {/* 6 & 7. CTA Buttons */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/events"
                  className="inline-flex items-center gap-2 rounded-full bg-[#142B45] hover:bg-[#368B9E] text-[#EBF3F1] text-xs sm:text-sm font-mono font-bold uppercase tracking-[0.14em] px-7 py-3.5 transition-colors"
                >
                  <span>Register Now</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <a
                  href="#competitions"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#142B45] hover:bg-[#142B45] hover:text-[#EBF3F1] text-[#142B45] text-xs sm:text-sm font-mono font-bold uppercase tracking-[0.14em] px-7 py-3 transition-colors"
                >
                  <span>Explore Events</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          ACT 02 — "INDIA NEEDS FOUNDERS." -> Fullscreen Cinematic Video
      ============================================================ */}
      <ManifestoFullscreen onActiveChange={setHideNav} />

      <ColdMarqueeTicker />

      {/* ============================================================
          ACT 03 — SPEAKERS ("Learn from those who build.")
      ============================================================ */}
      <section
        id="experiences"
        className="relative bg-[#368B9E] text-[#EDF5FA] cold-riso-dark py-20 sm:py-28 border-b-2 border-[#142B45]"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-12">
          <div className="grid lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-block font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] px-3 py-1 bg-[#142B45] text-[#A6EDFF] -rotate-1 sticker-cut">
                03 / SPEAKERS · SHARKSPHERE
              </span>
              <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.03em] leading-[0.95]">
                Learn from those who build.
              </h2>
              <p className="text-base text-[#EDF5FA]/85 max-w-xl">
                Founders, investors, and ecosystem operators joining TAKSH 2027
                to share unfiltered playbooks from zero to scale.
              </p>
            </div>
            <div className="hidden md:block lg:col-span-5 h-52 sm:h-72 lg:h-80 w-full">
              <OutlineGlbViewer
                modelUrl="/models/fleur-de-lotus.glb"
                solidMode
                tintPalette={LOTUS_PALETTE}
                zoom={1.45}
                rotateSpeed={0.22}
                cameraPitch={0.42}
              />
            </div>
          </div>

          {/* ULTRA-HIGHLIGHTED HEADLINER — AMAN GUPTA */}
          <div className="relative bg-[#142B45] text-[#EDF5FA] border-2 border-[#EDF5FA] shadow-[6px_6px_0px_#A6EDFF] sm:shadow-[10px_10px_0px_#A6EDFF] overflow-hidden">
            {/* Oversized Watermark */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 right-6 font-display text-[10rem] sm:text-[14rem] font-extrabold leading-none text-[#A6EDFF]/10 select-none"
            >
              01
            </span>

            <div className="grid lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 relative min-h-[360px] sm:min-h-[440px] bg-[#081321] border-b-2 lg:border-b-0 lg:border-r-2 border-[#A6EDFF]/40 overflow-hidden">
                <Image
                  src={FEATURED_SPEAKER.photo}
                  alt={FEATURED_SPEAKER.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  priority
                  className="object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#142B45] via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 bg-[#A6EDFF] text-[#142B45] font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] -rotate-1 sticker-cut-ink">
                  ★ {FEATURED_SPEAKER.tag}
                </div>
              </div>

              <div className="lg:col-span-7 p-6 sm:p-12 flex flex-col justify-between gap-8 relative z-10">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#A6EDFF]">
                      MAIN STAGE KEYNOTE
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded-full border border-[#A6EDFF]/40 text-[#EDF5FA]">
                      {FEATURED_SPEAKER.org}
                    </span>
                  </div>

                  <h3 className="font-display text-4xl sm:text-7xl font-extrabold tracking-[-0.04em] leading-[0.9] text-[#EDF5FA]">
                    AMAN
                    <br />
                    <span className="text-[#A6EDFF]">GUPTA</span>
                  </h3>

                  <p className="font-serif italic text-2xl sm:text-3xl text-[#83BBD4]">
                    {FEATURED_SPEAKER.role} · boAt Lifestyle
                  </p>

                  <p className="text-base sm:text-lg text-[#EDF5FA]/85 max-w-xl leading-relaxed pt-1">
                    {FEATURED_SPEAKER.bio}
                  </p>
                </div>

                <div className="pt-6 border-t border-[#A6EDFF]/25 flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#A6EDFF]">
                    29 January 2027 · NST Pune
                  </span>
                  <Link
                    href="/events"
                    className="inline-flex items-center gap-2 rounded-full bg-[#A6EDFF] hover:bg-[#EDF5FA] text-[#142B45] font-mono text-xs font-bold uppercase tracking-wider px-6 py-3 transition-colors"
                  >
                    <span>Reserve Keynote Seat</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* ASYMMETRIC EDITORIAL ROSTER — 6 SHARKSPHERE ECOSYSTEM SPEAKERS */}
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start pt-4 min-w-0 w-full">
            {/* Left: Active Speaker Spotlight Plate */}
            <div className="lg:col-span-5 min-w-0 w-full bg-[#EBF3F1] text-[#142B45] pop-box overflow-hidden">
              <div className="relative h-72 sm:h-96 w-full bg-[#CFE5E5] border-b-2 border-[#142B45] overflow-hidden">
                <Image
                  key={activeSpeaker.id}
                  src={activeSpeaker.photo}
                  alt={activeSpeaker.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-top"
                />
                <span className="absolute top-3 left-3 sm:top-4 sm:left-4 font-mono text-xs font-bold px-2.5 py-1 bg-[#142B45] text-[#A6EDFF]">
                  0{activeSpeakerIdx + 2} /
                </span>
                <span className="absolute top-3 right-3 sm:top-4 sm:right-4 font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-[#A6EDFF] border border-[#142B45] text-[#142B45]">
                  {activeSpeaker.tag}
                </span>
              </div>

              <div className="p-5 sm:p-7 space-y-2.5 sm:space-y-3 min-w-0">
                <h3 className="font-display text-xl sm:text-3xl font-extrabold leading-tight break-words">
                  {activeSpeaker.name}
                </h3>
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#2B468B] break-words">
                  {activeSpeaker.role} · {activeSpeaker.org}
                </p>
                <p className="text-sm text-[#142B45]/85 leading-relaxed">
                  {activeSpeaker.bio}
                </p>
              </div>
            </div>

            {/* Right: Sleek Interactive Numbered Roster */}
            <div className="lg:col-span-7 min-w-0 w-full border-t-2 border-[#EDF5FA]/40 divide-y divide-[#EDF5FA]/25 overflow-hidden">
              {ECOSYSTEM_SPEAKERS.map((sp, idx) => {
                const isActive = idx === activeSpeakerIdx;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onMouseEnter={() => setActiveSpeakerIdx(idx)}
                    onClick={() => setActiveSpeakerIdx(idx)}
                    className={`w-full max-w-full min-w-0 overflow-hidden text-left py-3.5 sm:py-4 px-3 sm:px-5 flex items-center justify-between gap-3 sm:gap-4 transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#142B45] text-[#EDF5FA]"
                        : "hover:bg-[#142B45]/40 text-[#EDF5FA]"
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                      <span
                        className={`font-mono text-[11px] sm:text-xs font-bold shrink-0 ${
                          isActive ? "text-[#A6EDFF]" : "text-[#EDF5FA]/65"
                        }`}
                      >
                        0{idx + 2}
                      </span>

                      <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-[#A6EDFF]/60 shrink-0 bg-[#CFE5E5]">
                        <Image
                          src={sp.photo}
                          alt={sp.name}
                          fill
                          sizes="48px"
                          className="object-cover object-top"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="font-display text-base sm:text-xl font-bold truncate">
                          {sp.name}
                        </div>
                        <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#A6EDFF]/85 truncate">
                          {sp.role} · {sp.org}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`hidden sm:inline-block shrink-0 font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 border ${
                        isActive
                          ? "bg-[#A6EDFF] text-[#142B45] border-[#142B45]"
                          : "border-[#EDF5FA]/35 text-[#EDF5FA]/80"
                      }`}
                    >
                      {sp.tag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          PAST SPEAKERS (Shark Sphere masterclasses)
      ============================================================ */}
      <section
        id="past-speakers"
        className="relative bg-[#EBF3F1] cold-riso-light py-20 sm:py-28"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-10">
          <div className="space-y-3">
            <span className="inline-block font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] px-3 py-1 bg-[#142B45] text-[#EDF5FA]">
              Shark Sphere Masterclasses
            </span>
            <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.03em] text-[#142B45]">
              Past speakers.
            </h2>
            <p className="text-base text-[#142B45]/80 max-w-xl">
              Industry leaders who have already taught our builders at Newton
              School of Technology.
            </p>
          </div>

          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {PAST_SPEAKERS.map((speaker) => (
              <li key={speaker.name}>
                <a
                  href={speaker.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${speaker.name}, ${speaker.role}, ${speaker.org}. LinkedIn (opens in a new tab)`}
                  className="group block h-full bg-white border-2 border-[#142B45] hover:shadow-[6px_6px_0px_#368B9E] transition-shadow"
                >
                  <div className="relative aspect-square bg-[#CFE5E5] border-b-2 border-[#142B45] overflow-hidden">
                    <Image
                      src={speaker.photo}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="p-3 sm:p-4 space-y-1">
                    <h3 className="font-display text-base sm:text-lg font-bold leading-tight text-[#142B45] group-hover:text-[#2B468B]">
                      {speaker.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#142B45]/80">
                      {speaker.role}
                    </p>
                    <p className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#2B468B]">
                      {speaker.org}
                    </p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============================================================
          ACT 04 — THE ARENA (Cold Pop Stacked Competition Bands)
      ============================================================ */}
      <ColdMarqueeTicker
        variant="ink"
        items={[
          `${String(events.length).padStart(2, "0")} ${events.length === 1 ? "EVENT" : "EVENTS"}`,
          ...events.map((event) =>
            [event.name, event.prize].filter(Boolean).join(" · ")
          ),
          "REGISTER ON UNSTOP",
          "FINALS AT NST PUNE",
        ]}
      />
      <section
        id="competitions"
        className="relative bg-[#CFE5E5] cold-riso-light py-20 sm:py-28 border-b-2 border-[#142B45]"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-block font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] px-3 py-1 bg-[#142B45] text-[#EDF5FA]">
                04 / THE ARENA
              </span>
              <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.03em] text-[#142B45]">
                Ideas are meant to be tested.
              </h2>
              <p className="font-mono text-xs uppercase tracking-wider text-[#2B468B]">
                Register on Unstop · Finals at NST Pune
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span className="hidden sm:inline-block -rotate-3 px-3 py-1.5 bg-[#A5AED9] text-[#142B45] font-mono text-[11px] font-bold uppercase tracking-wider sticker-cut-ink">
                BUILD &gt; TALK
              </span>
              <div className="bg-[#EBF3F1] px-6 py-4 pop-box">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#368B9E]">
                  Proposed Total Prize Pool
                </div>
                <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#142B45]">
                  ₹2,00,000
                </div>
              </div>
            </div>
          </div>

          {/* Horizontal Editorial Competition Bands (Not Generic 3-Col Cards) */}
          <div className="space-y-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          AGENDA, FINAL CALL, FAQ & FOOTER
      ============================================================ */}
      <section
        id="agenda"
        className="relative cold-sky-bg py-20 sm:py-28"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-20">
          {/* Clean Numbered Timetable Agenda with Suitari corner ornaments */}
          <div className="relative bg-[#CFE5E5]/55 pop-box-teal p-6 sm:p-14 overflow-visible">
            {/* Top-left corner Suitari */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute -top-24 -left-24 w-44 h-44 z-30 -rotate-12"
            >
              <OutlineGlbViewer
                modelUrl="/models/taksh-tutari.glb"
                solidMode
                textureUrl="/textures/suitari-mandala.jpg"
                rotateSpeed={0}
                cameraYaw={0.15}
                cameraPitch={0.08}
                zoom={1.15}
              />
            </div>

            {/* Bottom-right corner Suitari (mirrored) */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute -bottom-24 -right-24 w-44 h-44 z-30 rotate-[168deg]"
            >
              <OutlineGlbViewer
                modelUrl="/models/taksh-tutari.glb"
                solidMode
                textureUrl="/textures/suitari-mandala.jpg"
                rotateSpeed={0}
                cameraYaw={0.15}
                cameraPitch={0.08}
                zoom={1.15}
              />
            </div>

            <div className="relative z-10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-[#142B45] pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#368B9E] font-bold">
                    29 January 2027 · Proposed Programme
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#142B45]">
                    Summit Agenda
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#2B468B]">
                  Final timings to be announced.
                </span>
              </div>

              <div className="divide-y divide-[#142B45]/25 border-b border-[#142B45]/25">
                {AGENDA_ITEMS.map((item) => (
                  <div
                    key={item.step}
                    className="py-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-6">
                      <span className="font-mono text-sm font-bold text-[#368B9E]">
                        {item.step}
                      </span>
                      <span className="font-display text-lg sm:text-2xl font-bold text-[#142B45]">
                        {item.title}
                      </span>
                    </div>
                    <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-widest text-[#2B468B]">
                      NST Pune
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          FULL-SCREEN FINALE — Pure White + Rotating Corner Rangoli
      ============================================================ */}
      <section className="relative min-h-screen w-full cold-sky-bg text-[#1B2A5A] border-y border-[#142B45]/12 overflow-hidden flex items-center justify-center">
        {/* Top-right minimal rotating cool enamel rangoli */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 sm:-top-32 sm:-right-32 w-[200px] sm:w-[360px] lg:w-[440px] aspect-square opacity-20 sm:opacity-35 animate-[spin_60s_linear_infinite]"
        >
          <Image
            src="/TAKSH-Rangoli-WhiteBG.png"
            alt=""
            fill
            sizes="(max-width: 640px) 200px, (max-width: 1024px) 360px, 440px"
            className="object-contain"
          />
        </div>

        {/* Bottom-left minimal rotating tinted lotus flower */}
        <div
          aria-hidden="true"
          className="pointer-events-none block absolute -bottom-10 -left-10 sm:-bottom-20 sm:-left-20 w-[180px] sm:w-[320px] lg:w-[420px] aspect-square opacity-35 sm:opacity-50"
        >
          <OutlineGlbViewer
            modelUrl="/models/fleur-de-lotus.glb"
            solidMode
            tintPalette={["#368B9E", "#83BBD4", "#2B468B", "#C2A060", "#EDF5FA"]}
            rotateSpeed={0.14}
            zoom={1.08}
          />
        </div>

        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 sm:px-10 py-24 sm:py-32 flex flex-col items-center text-center gap-7">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-[#368B9E]">
            TAKSH 2027 · Apogee of Ambition
          </p>

          <div className="space-y-1">
            <p className="font-serif italic font-normal text-4xl sm:text-6xl lg:text-7xl tracking-[-0.01em] text-[#2B468B] leading-[1.02]">
              Built in India.
            </p>
            <h2 className="font-display font-extrabold text-4xl sm:text-7xl lg:text-[6.2rem] tracking-[-0.04em] text-[#142B45] leading-[0.92]">
              Shaping Tomorrow<span className="text-[#368B9E]">.</span>
            </h2>
          </div>

          <p className="font-sans text-base sm:text-lg text-[#142B45]/72 max-w-md leading-relaxed">
            One day. One campus. Founders, investors, and builders gathering at
            NST Pune to turn bold ideas into lasting ventures.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-3">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 rounded-full bg-[#142B45] hover:bg-[#368B9E] text-white font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.16em] px-8 py-4 transition-colors"
            >
              <span>Claim Your Pass</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href="/events"
              className="inline-flex items-center gap-2 rounded-full border border-[#142B45]/30 hover:border-[#142B45] text-[#142B45] font-mono text-xs sm:text-sm uppercase tracking-[0.16em] px-8 py-4 transition-colors"
            >
              <span>Pitch Your Startup</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================
          FAQ SECTION
      ============================================================ */}
      <section className="relative cold-sky-bg py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>

      <TakshFooter />
    </div>
  );
}
