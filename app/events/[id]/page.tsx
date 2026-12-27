import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { COMPETITIONS } from "@/lib/taksh-data";

export function generateStaticParams() {
  return COMPETITIONS.map((comp) => ({ id: comp.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const comp = COMPETITIONS.find((c) => c.id === id);
  if (!comp) return { title: "Event Not Found · TAKSH 2027" };
  return {
    title: `${comp.name} · TAKSH 2027`,
    description: comp.summary,
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const comp = COMPETITIONS.find((c) => c.id === id);
  if (!comp) notFound();

  const otherEvents = COMPETITIONS.filter((c) => c.id !== comp.id);

  return (
    <div className="min-h-screen bg-[#EBF3F1] text-[#142B45]">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 bg-[#EBF3F1]/92 backdrop-blur-md border-b-2 border-[#142B45]">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-4">
          <Link
            href="/#competitions"
            className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#142B45] hover:text-[#368B9E] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Arena</span>
          </Link>

          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/TAKSH_WEB_DESIGN_KIT/02_full_lockup_horizontal/lockup_transparent_black.svg"
              alt="TAKSH 2027"
              width={1490}
              height={420}
              priority
              className="h-6 w-auto"
            />
          </Link>
        </div>
      </header>

      {/* Hero Split */}
      <main className="max-w-7xl mx-auto px-6 sm:px-10 py-14 sm:py-20 space-y-16">
        <section className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-[0.18em] px-3 py-1 bg-[#142B45] text-[#EDF5FA]">
                {comp.index}
              </span>
              <span className="inline-block font-mono text-xs font-bold px-3 py-1 bg-[#A6EDFF] border-2 border-[#142B45] text-[#142B45]">
                Prize Pool: {comp.prize}
              </span>
            </div>

            <h1 className="font-display text-5xl sm:text-7xl font-extrabold tracking-[-0.04em] leading-[0.94] text-[#142B45]">
              {comp.name}
            </h1>

            <p className="font-serif italic text-2xl sm:text-3xl text-[#2B468B]">
              {comp.tagline}
            </p>

            <p className="text-base sm:text-lg text-[#142B45]/80 max-w-2xl leading-relaxed">
              {comp.summary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/#competitions"
                className="inline-flex items-center gap-2 rounded-full bg-[#142B45] hover:bg-[#368B9E] text-[#EDF5FA] font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.14em] px-8 py-4 transition-colors"
              >
                <span>Register for {comp.name}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <span className="font-mono text-xs uppercase tracking-wider text-[#2B468B] px-2">
                Teams of 2–4 · NST Pune
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] w-full bg-[#CFE5E5] pop-box-teal overflow-hidden">
              <Image
                src={comp.posterUrl}
                alt={`${comp.name} poster`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Rounds & Rules Split */}
        <section className="grid md:grid-cols-2 gap-8">
          <div className="bg-[#CFE5E5]/55 pop-box p-7 sm:p-9 space-y-6">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#368B9E]">
                Competition Format
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#142B45]">
                Rounds & Timeline
              </h2>
            </div>

            <div className="divide-y-2 divide-[#142B45]/15">
              {comp.rounds.map((r) => (
                <div
                  key={r.step}
                  className="py-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm font-bold text-[#368B9E]">
                      {r.step}
                    </span>
                    <span className="font-display text-lg font-bold text-[#142B45]">
                      {r.title}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-[#EBF3F1] border border-[#142B45] text-[#2B468B] shrink-0">
                    {r.format}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white pop-box-teal p-7 sm:p-9 space-y-6">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#368B9E]">
                Guidelines
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#142B45]">
                Rules & Eligibility
              </h2>
            </div>

            <ul className="space-y-4">
              {comp.rules.map((rule) => (
                <li
                  key={rule}
                  className="flex items-start gap-3 text-sm sm:text-base text-[#142B45]/85 leading-relaxed"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#368B9E] shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Cross-link to Other Events */}
        {otherEvents.length > 0 && (
          <section className="border-t-2 border-[#142B45] pt-12 space-y-6">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#368B9E]">
              Explore Other Competitions
            </p>
            <div className="grid sm:grid-cols-2 gap-6">
              {otherEvents.map((other) => (
                <Link
                  key={other.id}
                  href={`/events/${other.id}`}
                  className="group bg-white border-2 border-[#142B45] shadow-[6px_6px_0px_#142B45] hover:shadow-[6px_6px_0px_#368B9E] p-6 flex items-center justify-between gap-4 transition-all"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#368B9E] font-bold">
                      {other.index} · {other.prize}
                    </p>
                    <h3 className="font-display text-2xl font-extrabold text-[#142B45] group-hover:text-[#368B9E] transition-colors">
                      {other.name}
                    </h3>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-[#142B45] group-hover:text-[#368B9E] transition-colors shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
