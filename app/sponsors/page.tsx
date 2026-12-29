import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TakshFooter } from "@/components/TakshFooter";
import { SPONSORS } from "@/lib/taksh-data";

export const metadata: Metadata = {
  title: "Sponsors · TAKSH 2027",
  description:
    "Call for sponsorships: partner with TAKSH 2027, the official Entrepreneurship Summit of Newton School of Technology, Pune.",
};

const CONTACTS = [
  {
    role: "Partnerships Head",
    name: "Rameez Rahman",
    phone: "+91 93018 04524",
  },
  {
    role: "Events Head",
    name: "Yasir Eqbal",
    phone: "+91 82352 23676",
  },
];

const CHANNELS = [
  {
    label: "Email",
    value: "taksh@shark-sphere.com",
    href: `mailto:taksh@shark-sphere.com?subject=${encodeURIComponent("TAKSH 2027 sponsorship")}`,
  },
  {
    label: "Instagram",
    value: "@taksh.esummit",
    href: "https://www.instagram.com/taksh.esummit/",
  },
  {
    label: "Website",
    value: "taksh.shark-sphere.com",
    href: "https://taksh.shark-sphere.com",
  },
];

const EYEBROW =
  "font-mono text-xs sm:text-[11px] font-bold uppercase tracking-[0.18em]";
const BUTTON =
  "inline-flex items-center justify-center gap-2 min-h-11 rounded-full border-2 border-[#142B45] text-sm font-bold px-5 transition-colors";

export default function SponsorsPage() {
  return (
    <div className="min-h-screen cold-sky-bg text-[#142B45]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 sm:px-10 pt-32 sm:pt-40 pb-20 sm:pb-28 space-y-16">
        <div className="space-y-4">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#2B468B]">
            29 January 2027 · NST Pune
          </p>
          <h1 className="font-display text-[min(8.1vw,3rem)] sm:text-6xl lg:text-7xl font-extrabold tracking-[-0.04em] leading-[0.94]">
            Call for Sponsorships
          </h1>
          <p className="font-serif italic text-2xl sm:text-3xl text-[#2B468B]">
            Apogee of Ambition
          </p>
          <p className="text-base sm:text-lg text-[#142B45]/80 max-w-2xl leading-relaxed">
            Partner with the official Entrepreneurship Summit of Newton School
            of Technology, Pune. Reach out to our team for partnership decks,
            custom deliverables, and sponsorship opportunities.
          </p>
        </div>

        {SPONSORS.length > 0 && (
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {SPONSORS.map((sponsor) => (
              <li key={sponsor.name}>
                <a
                  href={sponsor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full bg-white border-2 border-[#142B45] hover:shadow-[6px_6px_0px_#368B9E] transition-shadow p-5 space-y-4"
                >
                  <div className="relative h-24">
                    <Image
                      src={sponsor.logo}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-contain"
                    />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold">
                      {sponsor.name}
                    </h2>
                    <p className="font-mono text-xs sm:text-[11px] uppercase tracking-wider text-[#2B468B]">
                      {sponsor.tier}
                    </p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}

        <section aria-labelledby="contacts" className="space-y-6">
          <h2
            id="contacts"
            className="font-display text-[min(8vw,1.875rem)] leading-tight sm:text-5xl font-extrabold border-b-2 border-[#142B45] pb-4"
          >
            Direct sponsorship contacts
          </h2>
          <ul className="grid md:grid-cols-2 gap-6 sm:gap-8">
            {CONTACTS.map(({ role, name, phone }) => {
              const digits = phone.replace(/\D/g, "");
              return (
                <li
                  key={name}
                  className="bg-[#EBF3F1] pop-box-teal p-6 sm:p-8 space-y-6"
                >
                  <div className="space-y-2">
                    <p className={`${EYEBROW} text-[#2B468B]`}>{role}</p>
                    <h3 className="font-display text-2xl sm:text-4xl font-extrabold">
                      {name}
                    </h3>
                    <p className="font-mono text-base sm:text-lg">{phone}</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={`tel:+${digits}`}
                      aria-label={`Call ${name}`}
                      className={`${BUTTON} bg-[#142B45] text-[#EDF5FA] hover:bg-[#2B468B]`}
                    >
                      <Phone className="w-4 h-4" />
                      Call
                    </a>
                    <a
                      href={`https://wa.me/${digits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp ${name} (opens in a new tab)`}
                      className={`${BUTTON} hover:bg-[#A6EDFF]`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="channels" className="space-y-6">
          <h2
            id="channels"
            className="font-display text-[min(8vw,1.875rem)] leading-tight sm:text-5xl font-extrabold border-b-2 border-[#142B45] pb-4"
          >
            Official channels
          </h2>
          <ul className="pop-box bg-[#EBF3F1] divide-y-2 divide-[#142B45]">
            {CHANNELS.map(({ label, value, href }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(href.startsWith("https:") && {
                    target: "_blank",
                    rel: "noopener noreferrer",
                  })}
                  className="flex items-center justify-between gap-4 px-4 sm:px-6 py-5 hover:bg-[#CFE5E5]/65 transition-colors"
                >
                  <span className="min-w-0 space-y-1 sm:space-y-0 sm:flex sm:items-baseline">
                    <span
                      className={`${EYEBROW} block sm:w-36 shrink-0 text-[#2B468B]`}
                    >
                      {label}
                    </span>
                    <span className="block font-display text-base sm:text-xl font-bold [overflow-wrap:anywhere]">
                      {value}
                    </span>
                  </span>
                  <span className="w-8 h-8 rounded-full border-2 border-[#142B45] bg-[#A6EDFF] flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <TakshFooter />
    </div>
  );
}
