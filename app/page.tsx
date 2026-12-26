"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight, Info } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { OutlineGlbViewer } from "@/components/OutlineGlbViewer";
import { ManifestoFullscreen } from "@/components/ManifestoFullscreen";
import { SmoothScroll } from "@/components/SmoothScroll";
import { RegistrationModal } from "@/components/RegistrationModal";
import { CompetitionModal } from "@/components/CompetitionModal";
import { ColdAtmosphere } from "@/components/ColdAtmosphere";
import { ColdMarqueeTicker } from "@/components/ColdMarqueeTicker";
import { FaqAccordion } from "@/components/FaqAccordion";
import { SevenSlabPillar } from "@/components/SevenSlabPillar";
import { VoxelHeritageLayer } from "@/components/VoxelHeritageLayer";

gsap.registerPlugin(ScrollTrigger);
import {
  AGENDA_ITEMS,
  COMPETITIONS,
  Competition,
  ECOSYSTEM_SPEAKERS,
  FAQ_ITEMS,
  FEATURED_SPEAKER,
} from "@/lib/taksh-data";

const LOTUS_PALETTE = [
  "#A6EDFF",
  "#83BBD4",
  "#A5AED9",
  "#2B468B",
  "#142B45",
  "#EDF5FA",
];

export default function HomePage() {
  const [activeSpeakerIdx, setActiveSpeakerIdx] = useState(0);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [registerMode, setRegisterMode] = useState<"attendee" | "startup">(
    "attendee"
  );
  const [registerTrack, setRegisterTrack] = useState("General Summit Pass");
  const [selectedComp, setSelectedComp] = useState<Competition | null>(null);
  const [hideNav, setHideNav] = useState(false);

  const heroSectionRef = useRef<HTMLElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const pillarProgressRef = useRef<number>(0);
  const portalProgressRef = useRef<number>(0);

  useEffect(() => {
    const section = heroSectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      pillarProgressRef.current = 1;
      portalProgressRef.current = 0;
      return;
    }

    const ctx = gsap.context(() => {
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
    }, section);

    // Ensure child ScrollTriggers (ManifestoFullscreen) recalculate below the hero pin-spacer
    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshId);
      ctx.revert();
    };
  }, []);

  const openReg = (
    mode: "attendee" | "startup" = "attendee",
    track = "General Summit Pass"
  ) => {
    setRegisterMode(mode);
    setRegisterTrack(track);
    setRegisterOpen(true);
  };

  const activeSpeaker =
    ECOSYSTEM_SPEAKERS[activeSpeakerIdx] ?? ECOSYSTEM_SPEAKERS[0];

  return (
    <div className="min-h-screen bg-[#EBF3F1] text-[#142B45] relative">
      <SmoothScroll />
      <ColdAtmosphere />
      <Navbar hidden={hideNav} onRegister={() => openReg("attendee")} />

      {/* ============================================================
          ACT 01 — THE ARRIVAL (Seven-Slab Scroll-Driven Pillar + Branding)
      ============================================================ */}
      <section
        ref={heroSectionRef}
        id="arrival"
        className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#D2E3EB] via-[#E3EEF2] to-[#EFF4F6] text-[#132B45] flex items-center pt-20 pb-8"
      >
        <VoxelHeritageLayer
          progressRef={pillarProgressRef}
          portalProgressRef={portalProgressRef}
          heroContentRef={heroContentRef}
        />

        <div
          ref={heroContentRef}
          className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 grid lg:grid-cols-12 gap-10 lg:gap-20 xl:gap-28 items-center will-change-transform"
        >
          {/* LEFT SIDE — Monumental Seven-Slab 3D Pillar */}
          <div className="lg:col-span-6 w-full h-[56vh] sm:h-[64vh] lg:h-[90vh] relative order-2 lg:order-1">
            <SevenSlabPillar progressRef={pillarProgressRef} />
          </div>

          {/* RIGHT SIDE — TAKSH 1.0 Event Branding */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end lg:pl-8 xl:pl-14 order-1 lg:order-2">
            <div className="w-full max-w-xl flex flex-col items-center text-center">
              {/* 1. Presents line */}
              <p className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#368B9E] mb-4">
                Newton School of Technology Presents
              </p>

              {/* 2. TAKSH 1.0 Logo */}
              <div className="w-full max-w-[300px] sm:max-w-[440px] mb-4">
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
                <button
                  type="button"
                  onClick={() => openReg("attendee")}
                  className="inline-flex items-center gap-2 rounded-full bg-[#142B45] hover:bg-[#368B9E] text-[#EBF3F1] text-xs sm:text-sm font-mono font-bold uppercase tracking-[0.14em] px-7 py-3.5 transition-colors cursor-pointer"
                >
                  <span>Register Now</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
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
              <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-[0.18em] px-3 py-1 bg-[#142B45] text-[#A6EDFF] -rotate-1 sticker-cut">
                03 / SPEAKERS · SHARKSPHERE ECOSYSTEM
              </span>
              <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.03em] leading-[0.95]">
                Learn from those who build.
              </h2>
              <p className="text-base text-[#EDF5FA]/85 max-w-xl">
                Founders, investors, and ecosystem operators joining TAKSH 2027
                to share unfiltered playbooks from zero to scale.
              </p>
            </div>
            <div className="lg:col-span-5 h-64 sm:h-80">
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
          <div className="relative bg-[#142B45] text-[#EDF5FA] border-2 border-[#EDF5FA] shadow-[10px_10px_0px_#A6EDFF] overflow-hidden">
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
                  priority
                  className="object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#142B45] via-transparent to-transparent opacity-60" />
                <div className="absolute top-5 left-5 inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#A6EDFF] text-[#142B45] font-mono text-[11px] font-bold uppercase tracking-[0.18em] -rotate-2 sticker-cut-ink">
                  ★ {FEATURED_SPEAKER.tag}
                </div>
              </div>

              <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between gap-8 relative z-10">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#A6EDFF]">
                      MAIN STAGE KEYNOTE
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded-full border border-[#A6EDFF]/40 text-[#EDF5FA]">
                      {FEATURED_SPEAKER.org}
                    </span>
                  </div>

                  <h3 className="font-display text-5xl sm:text-7xl font-extrabold tracking-[-0.04em] leading-[0.9] text-[#EDF5FA]">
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
                  <button
                    type="button"
                    onClick={() => openReg("attendee")}
                    className="inline-flex items-center gap-2 rounded-full bg-[#A6EDFF] hover:bg-[#EDF5FA] text-[#142B45] font-mono text-xs font-bold uppercase tracking-wider px-6 py-3 transition-colors cursor-pointer"
                  >
                    <span>Reserve Keynote Seat</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ASYMMETRIC EDITORIAL ROSTER — 6 SHARKSPHERE ECOSYSTEM SPEAKERS */}
          <div className="grid lg:grid-cols-12 gap-8 items-start pt-4">
            {/* Left: Active Speaker Spotlight Plate */}
            <div className="lg:col-span-5 bg-[#EBF3F1] text-[#142B45] pop-box overflow-hidden">
              <div className="relative h-80 sm:h-96 w-full bg-[#CFE5E5] border-b-2 border-[#142B45] overflow-hidden">
                <Image
                  key={activeSpeaker.id}
                  src={activeSpeaker.photo}
                  alt={activeSpeaker.name}
                  fill
                  className="object-cover object-top"
                />
                <span className="absolute top-4 left-4 font-mono text-xs font-bold px-2.5 py-1 bg-[#142B45] text-[#A6EDFF]">
                  0{activeSpeakerIdx + 2} /
                </span>
                <span className="absolute top-4 right-4 font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-[#A6EDFF] border border-[#142B45] text-[#142B45]">
                  {activeSpeaker.tag}
                </span>
              </div>

              <div className="p-6 sm:p-7 space-y-3">
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                  {activeSpeaker.name}
                </h3>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B468B]">
                  {activeSpeaker.role} · {activeSpeaker.org}
                </p>
                <p className="text-sm text-[#142B45]/85 leading-relaxed">
                  {activeSpeaker.bio}
                </p>
              </div>
            </div>

            {/* Right: Sleek Interactive Numbered Roster */}
            <div className="lg:col-span-7 border-t-2 border-[#EDF5FA]/40 divide-y divide-[#EDF5FA]/25">
              {ECOSYSTEM_SPEAKERS.map((sp, idx) => {
                const isActive = idx === activeSpeakerIdx;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onMouseEnter={() => setActiveSpeakerIdx(idx)}
                    onClick={() => setActiveSpeakerIdx(idx)}
                    className={`w-full text-left py-4 px-4 sm:px-5 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#142B45] text-[#EDF5FA]"
                        : "hover:bg-[#142B45]/40 text-[#EDF5FA]"
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className={`font-mono text-xs font-bold shrink-0 ${
                          isActive ? "text-[#A6EDFF]" : "text-[#EDF5FA]/65"
                        }`}
                      >
                        0{idx + 2}
                      </span>

                      <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#A6EDFF]/60 shrink-0 bg-[#CFE5E5]">
                        <Image
                          src={sp.photo}
                          alt={sp.name}
                          fill
                          className="object-cover object-top"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="font-display text-lg sm:text-xl font-bold truncate">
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
          ACT 04 — THE ARENA (Cold Pop Stacked Competition Bands)
      ============================================================ */}
      <ColdMarqueeTicker
        variant="ink"
        items={[
          "02 NATIONAL COMPETITIONS",
          "VENTUREFORGE · ₹1,00,000",
          "BRANDSTORM · ₹40,000",
          "TEAMS OF 2–4",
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
              <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-[0.18em] px-3 py-1 bg-[#142B45] text-[#EDF5FA]">
                04 / THE ARENA · 02 NATIONAL COMPETITIONS
              </span>
              <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.03em] text-[#142B45]">
                Ideas are meant to be tested.
              </h2>
              <p className="font-mono text-xs uppercase tracking-wider text-[#2B468B]">
                Teams of 2–4 · Online preliminaries · Offline finals at NST Pune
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
            {COMPETITIONS.map((comp) => (
              <article
                key={comp.id}
                className="bg-[#EBF3F1] pop-box-teal grid lg:grid-cols-12 items-center overflow-hidden"
              >
                <div className="lg:col-span-3 relative h-64 sm:h-72 lg:h-64 bg-[#CFE5E5]/60 border-b-2 lg:border-b-0 lg:border-r-2 border-[#142B45] overflow-hidden">
                  <Image
                    src={comp.posterUrl}
                    alt={`${comp.name} poster`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 25vw"
                    className="object-cover"
                  />
                </div>

                <div className="lg:col-span-6 p-6 sm:p-8 space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#368B9E] font-bold">
                      {comp.index}
                    </span>
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 bg-[#A6EDFF] border border-[#142B45] text-[#142B45]">
                      {comp.prize}
                    </span>
                  </div>
                  <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#142B45]">
                    {comp.name}
                  </h3>
                  <p className="font-serif italic text-xl text-[#2B468B]">
                    {comp.tagline}
                  </p>
                  <p className="text-sm text-[#142B45]/80">{comp.summary}</p>
                </div>

                <div className="lg:col-span-3 p-6 sm:p-8 border-t-2 lg:border-t-0 lg:border-l-2 border-[#142B45] flex flex-col justify-between gap-4 bg-[#EBF3F1]">
                  <div className="space-y-1.5">
                    {comp.rounds.map((r) => (
                      <div
                        key={r.step}
                        className="flex items-center justify-between text-xs border-b border-[#142B45]/15 pb-1"
                      >
                        <span className="font-medium">
                          <span className="font-mono text-[#368B9E] mr-1">
                            {r.step}.
                          </span>
                          {r.title}
                        </span>
                        <span className="font-mono text-[10px] uppercase text-[#2B468B]">
                          {r.format}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => openReg("attendee", comp.name)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#142B45] hover:bg-[#368B9E] text-[#EDF5FA] font-mono text-xs uppercase tracking-wider py-2.5 transition-colors cursor-pointer"
                    >
                      <span>Register</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedComp(comp)}
                      className="inline-flex items-center gap-1 rounded-full border-2 border-[#142B45] hover:bg-[#A6EDFF] text-[#142B45] font-mono text-xs uppercase px-3.5 py-2 transition-colors cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>Rules</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          AGENDA, FINAL CALL, FAQ & FOOTER
      ============================================================ */}
      <section
        id="agenda"
        className="relative bg-[#EBF3F1] cold-riso-light py-20 sm:py-28"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-20">
          {/* Clean Numbered Timetable Agenda with Suitari corner ornaments */}
          <div className="relative bg-[#CFE5E5]/55 pop-box-teal p-7 sm:p-11 overflow-visible">
            {/* Top-left corner Suitari */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute -top-16 -left-16 w-48 h-48 z-30 -rotate-12"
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
              className="pointer-events-none hidden md:block absolute -bottom-16 -right-16 w-48 h-48 z-30 rotate-[168deg]"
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
      <section className="relative min-h-screen w-full bg-white text-[#142B45] border-y border-[#142B45]/12 overflow-hidden flex items-center justify-center">
        {/* Top-right minimal rotating cool enamel rangoli */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 sm:-top-32 sm:-right-32 w-[260px] sm:w-[360px] lg:w-[440px] aspect-square opacity-35 animate-[spin_60s_linear_infinite]"
        >
          <Image
            src="/TAKSH-Rangoli-WhiteBG.png"
            alt=""
            fill
            sizes="(max-width: 640px) 260px, (max-width: 1024px) 360px, 440px"
            className="object-contain"
          />
        </div>

        {/* Bottom-left minimal rotating tinted lotus flower */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 sm:-bottom-20 sm:-left-20 w-[260px] sm:w-[360px] lg:w-[420px] aspect-square opacity-50"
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
            <h2 className="font-display font-extrabold text-5xl sm:text-7xl lg:text-[6.2rem] tracking-[-0.04em] text-[#142B45] leading-[0.92]">
              Shaping Tomorrow<span className="text-[#368B9E]">.</span>
            </h2>
          </div>

          <p className="font-sans text-base sm:text-lg text-[#142B45]/72 max-w-md leading-relaxed">
            One day. One campus. Founders, investors, and builders gathering at
            NST Pune to turn bold ideas into lasting ventures.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-3">
            <button
              type="button"
              onClick={() => openReg("attendee")}
              className="inline-flex items-center gap-2 rounded-full bg-[#142B45] hover:bg-[#368B9E] text-white font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.16em] px-8 py-4 transition-colors cursor-pointer"
            >
              <span>Claim Your Pass</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => openReg("startup", "Investor Arena")}
              className="inline-flex items-center gap-2 rounded-full border border-[#142B45]/30 hover:border-[#142B45] text-[#142B45] font-mono text-xs sm:text-sm uppercase tracking-[0.16em] px-8 py-4 transition-colors cursor-pointer"
            >
              <span>Pitch Your Startup</span>
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================
          FAQ SECTION
      ============================================================ */}
      <section className="relative bg-[#EBF3F1] cold-riso-light py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>

      {/* Proper Full-Bleed Cold-Pop Footer */}
      <footer className="bg-[#142B45] text-[#EDF5FA] border-t-2 border-[#142B45]">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-14 sm:py-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4 lg:col-span-2">
            <Image
              src="/TAKSH_WEB_DESIGN_KIT/02_full_lockup_horizontal/lockup_transparent_white.svg"
              alt="TAKSH 2027"
              width={1490}
              height={420}
              className="h-10 w-auto"
            />
            <p className="font-serif italic text-xl text-[#83BBD4]">
              Ancient Roots. Future Founders.
            </p>
            <p className="text-sm text-[#EDF5FA]/70 max-w-md leading-relaxed">
              The flagship E-Summit organised by Shark Sphere at Newton School
              of Technology, Pune.
            </p>
          </div>

          <div className="space-y-3">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#A6EDFF]">
              Navigate
            </p>
            <ul className="space-y-2 text-sm text-[#EDF5FA]/80">
              <li>
                <a href="#arrival" className="hover:text-[#A6EDFF] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#awakening" className="hover:text-[#A6EDFF] transition-colors">
                  Manifesto
                </a>
              </li>
              <li>
                <a href="#experiences" className="hover:text-[#A6EDFF] transition-colors">
                  Speakers
                </a>
              </li>
              <li>
                <a href="#competitions" className="hover:text-[#A6EDFF] transition-colors">
                  The Arena
                </a>
              </li>
              <li>
                <a href="#agenda" className="hover:text-[#A6EDFF] transition-colors">
                  Agenda &amp; FAQ
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#A6EDFF]">
              Event Details
            </p>
            <ul className="space-y-2 text-sm text-[#EDF5FA]/80">
              <li>29 January 2027</li>
              <li>Newton School of Technology</li>
              <li>Pune, Maharashtra</li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => openReg("attendee")}
                  className="font-mono text-xs uppercase tracking-wider text-[#A6EDFF] hover:underline cursor-pointer"
                >
                  Register now ↗
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#EDF5FA]/15">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#83BBD4]">
            <span>© 2027 TAKSH E-Summit · All rights reserved</span>
            <span>Organised by Shark Sphere</span>
          </div>
        </div>
      </footer>

      <RegistrationModal
        key={`${registerMode}-${registerTrack}-${registerOpen}`}
        isOpen={registerOpen}
        initialMode={registerMode}
        initialTrack={registerTrack}
        onClose={() => setRegisterOpen(false)}
      />

      <CompetitionModal
        competition={selectedComp}
        onClose={() => setSelectedComp(null)}
        onRegister={(name) => openReg("attendee", name)}
      />
    </div>
  );
}
