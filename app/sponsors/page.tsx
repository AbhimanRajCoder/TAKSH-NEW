import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TakshFooter } from "@/components/TakshFooter";
import { MANIFESTO_STATS, SPONSORS } from "@/lib/taksh-data";

export const metadata: Metadata = {
  title: "Sponsors · TAKSH 2027",
  description:
    "Sponsors and partners of TAKSH 2027, the E-Summit at Newton School of Technology, Pune. Partner with us.",
};

const CONTACT_EMAIL = "admin@shark-sphere.com";

export default function SponsorsPage() {
  return (
    <div className="min-h-screen bg-[#EBF3F1] text-[#142B45]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 sm:px-10 pt-32 sm:pt-40 pb-20 sm:pb-28 space-y-16">
        <div className="space-y-4">
          <h1 className="font-display text-[min(11.6vw,3rem)] sm:text-7xl font-extrabold tracking-[-0.04em] leading-[0.94]">
            Sponsors
          </h1>
          <p className="text-base sm:text-lg text-[#142B45]/80 max-w-xl leading-relaxed">
            The companies and communities that help student founders build at
            TAKSH 2027.
          </p>
        </div>

        {SPONSORS.length > 0 ? (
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
        ) : (
          <p className="bg-white pop-box p-8 text-lg">
            Our 2027 sponsors will be announced soon.
          </p>
        )}

        <section className="bg-[#142B45] text-[#EDF5FA] p-7 sm:p-12 space-y-8 shadow-[8px_8px_0px_#368B9E]">
          <div className="space-y-3">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em]">
              Partner with TAKSH
            </h2>
            <p className="text-base sm:text-lg text-[#EDF5FA]/85 max-w-2xl leading-relaxed">
              Put your brand in front of student founders, early-stage startups
              and investors on one campus, on one day.
            </p>
          </div>
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-y border-[#A6EDFF]/25 py-6">
            {MANIFESTO_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1">
                <dt className="text-sm text-[#EDF5FA]/80">{stat.label}</dt>
                <dd className="font-display text-[min(5vw,1.5rem)] sm:text-3xl lg:text-2xl xl:text-3xl font-extrabold text-[#A6EDFF]">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("TAKSH 2027 sponsorship")}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#A6EDFF] hover:bg-white text-[#142B45] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider px-6 py-3.5 transition-colors"
          >
            <span>Become a sponsor</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </section>
      </main>
      <TakshFooter />
    </div>
  );
}
