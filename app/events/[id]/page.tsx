import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Plus } from "lucide-react";
import { EventPoster } from "@/components/EventPoster";
import { RegisterLink } from "@/components/RegisterLink";
import { contactHref } from "@/lib/event-form";
import { getEvents } from "@/lib/events";

// Without this, the first visit after an admin change can show the event as it was at build time.
export const ensureStatic = "navigation";

type Props = { params: Promise<{ id: string }> };

const SECTIONS = [
  { id: "about", label: "About" },
  { id: "prizes", label: "Prizes" },
  { id: "announcements", label: "Announcements" },
  { id: "contact", label: "Contact" },
  { id: "qa", label: "Q&A" },
];

const HEADING =
  "font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] text-[#142B45]";

export async function generateStaticParams() {
  const events = await getEvents();
  // Next.js needs at least one path at build time. The placeholder renders the 404 page.
  if (events.length === 0) return [{ id: "__none__" }];
  return events.map((event) => ({ id: event.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const event = (await getEvents()).find((e) => e.slug === id);
  if (!event) return { title: "Event Not Found · TAKSH 2027" };
  return {
    title: `${event.name} · TAKSH 2027`,
    description: event.summary,
  };
}

function Empty({ children }: { children: string }) {
  return <p className="text-[#142B45]/75">{children}</p>;
}

export default async function EventDetailPage({ params }: Props) {
  const { id } = await params;
  const events = await getEvents();
  const event = events.find((e) => e.slug === id);
  if (!event) notFound();

  const otherEvents = events.filter((e) => e.id !== event.id);

  return (
    <div className="min-h-screen bg-[#EBF3F1] text-[#142B45]">
      <header className="sticky top-0 z-30 bg-[#EBF3F1] border-b-2 border-[#142B45]">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-4">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#142B45] hover:text-[#368B9E] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Events</span>
          </Link>

          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/TAKSH_WEB_DESIGN_KIT/02_full_lockup_horizontal/lockup_transparent_black.svg"
              alt="TAKSH 2027"
              width={1490}
              height={420}
              className="h-6 w-auto"
            />
          </Link>
        </div>
        <nav
          aria-label="Event sections"
          className="border-t border-[#142B45]/20 overflow-x-auto"
        >
          <ul className="max-w-7xl mx-auto px-6 sm:px-10 flex gap-6 sm:gap-8">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block py-3 text-sm font-semibold whitespace-nowrap hover:text-[#2B468B] hover:underline underline-offset-4 decoration-2"
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-6 sm:px-10 py-14 sm:py-20 space-y-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 min-w-0 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              {event.category && (
                <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-[0.18em] px-3 py-1 bg-[#142B45] text-[#EDF5FA]">
                  {event.category}
                </span>
              )}
              {event.prize && (
                <span className="inline-block font-mono text-xs font-bold px-3 py-1 bg-[#A6EDFF] border-2 border-[#142B45] text-[#142B45]">
                  Prize Pool: {event.prize}
                </span>
              )}
            </div>

            <h1 className="font-display text-[clamp(1.6rem,7.6vw,3.25rem)] xl:text-6xl font-extrabold tracking-[-0.04em] leading-[0.98] text-[#142B45] break-words">
              {event.name}
            </h1>

            {event.tagline && (
              <p className="font-serif italic text-2xl sm:text-3xl text-[#2B468B]">
                {event.tagline}
              </p>
            )}

            <p className="text-base sm:text-lg text-[#142B45]/80 max-w-2xl leading-relaxed">
              {event.summary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <RegisterLink event={event} />
              {!event.unstop_url && event.contacts.length > 0 && (
                <a
                  href="#contact"
                  className="inline-flex items-center min-h-11 rounded-full border-2 border-[#142B45] hover:bg-[#A6EDFF] text-sm font-bold px-5 transition-colors"
                >
                  Ask the organisers
                </a>
              )}
              {event.details && (
                <span className="font-mono text-xs uppercase tracking-wider text-[#2B468B] px-2">
                  {event.details}
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] w-full bg-[#CFE5E5] pop-box-teal overflow-hidden">
              <EventPoster
                event={event}
                sizes="(max-width: 1024px) 100vw, 42vw"
                preload
              />
            </div>
          </div>
        </div>

        <section id="about" className="scroll-mt-32 space-y-8">
          <h2 className={HEADING}>About</h2>
          {event.about && (
            <p className="max-w-3xl text-base sm:text-lg leading-relaxed text-[#142B45]/85 whitespace-pre-line">
              {event.about}
            </p>
          )}
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <div className="bg-[#CFE5E5]/55 pop-box p-7 sm:p-9 space-y-4">
              <h3 className="font-display text-2xl font-extrabold">Schedule</h3>
              {event.schedule.length > 0 ? (
                <ol className="divide-y-2 divide-[#142B45]/15">
                  {event.schedule.map((item, idx) => (
                    <li key={idx} className="py-4 flex gap-4">
                      <span className="font-mono text-sm font-bold text-[#2B468B] pt-1">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-lg font-bold">
                          {item.title}
                        </p>
                        <p className="text-sm text-[#142B45]/80">
                          {item.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <Empty>The schedule will be announced soon.</Empty>
              )}
            </div>

            <div className="bg-white pop-box-teal p-7 sm:p-9 space-y-6">
              <h3 className="font-display text-2xl font-extrabold">
                Rules &amp; Eligibility
              </h3>
              {event.rules.length > 0 ? (
                <ul className="space-y-4">
                  {event.rules.map((rule, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm sm:text-base text-[#142B45]/85 leading-relaxed"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#368B9E] shrink-0 mt-0.5" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>The rules will be announced soon.</Empty>
              )}
            </div>
          </div>
        </section>

        <section id="prizes" className="scroll-mt-32 space-y-8">
          <h2 className={HEADING}>Prizes</h2>
          <div className="bg-[#142B45] text-[#EDF5FA] p-7 sm:p-10 shadow-[6px_6px_0px_#368B9E] space-y-8">
            <div>
              <p className="text-sm text-[#EDF5FA]/80">Prize pool</p>
              <p className="font-display text-4xl sm:text-6xl font-extrabold text-[#A6EDFF]">
                {event.prize || "To be announced"}
              </p>
            </div>
            {event.prizes.length > 0 && (
              <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 border-t border-[#A6EDFF]/25 pt-6">
                {event.prizes.map((item, idx) => (
                  <li key={idx}>
                    <p className="font-display text-xl font-bold">
                      {item.title}
                    </p>
                    <p className="text-[#EDF5FA]/85">{item.detail}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section id="announcements" className="scroll-mt-32 space-y-6">
          <h2 className={HEADING}>Announcements</h2>
          {event.announcements.length > 0 ? (
            <ul className="border-t-2 border-[#142B45] divide-y-2 divide-[#142B45]/15">
              {event.announcements.map((item, idx) => (
                <li key={idx} className="py-5 space-y-1 max-w-3xl">
                  <h3 className="font-display text-xl font-bold">
                    {item.title}
                  </h3>
                  <p className="text-[#142B45]/85 leading-relaxed whitespace-pre-line">
                    {item.detail}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>There are no announcements yet.</Empty>
          )}
        </section>

        <section id="contact" className="scroll-mt-32 space-y-6">
          <h2 className={HEADING}>Contact</h2>
          {event.contacts.length > 0 ? (
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {event.contacts.map((item, idx) => {
                const href = contactHref(item.detail);
                return (
                  <li
                    key={idx}
                    className="bg-white border-2 border-[#142B45] p-6 min-w-0"
                  >
                    <p className="font-display text-lg font-bold">
                      {item.title}
                    </p>
                    {href ? (
                      <a
                        href={href}
                        className="text-[#2B468B] underline underline-offset-4 break-words"
                      >
                        {item.detail}
                      </a>
                    ) : (
                      <p className="break-words">{item.detail}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty>Contact details will be added soon.</Empty>
          )}
        </section>

        <section id="qa" className="scroll-mt-32 space-y-6">
          <h2 className={HEADING}>Q&amp;A</h2>
          {event.faqs.length > 0 ? (
            <div className="bg-white pop-box divide-y-2 divide-[#142B45]">
              {event.faqs.map((item, idx) => (
                <details key={idx} className="group">
                  <summary className="flex items-center justify-between gap-4 px-6 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-display text-lg font-bold hover:bg-[#CFE5E5]/35">
                    {item.title}
                    <Plus className="w-5 h-5 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="px-6 pb-6 max-w-3xl text-[#142B45]/85 leading-relaxed whitespace-pre-line">
                    {item.detail}
                  </p>
                </details>
              ))}
            </div>
          ) : (
            <Empty>Questions and answers will be added soon.</Empty>
          )}
        </section>

        {otherEvents.length > 0 && (
          <section className="border-t-2 border-[#142B45] pt-12 space-y-6">
            <h2 className="font-display text-2xl font-extrabold">
              Other events
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              {otherEvents.map((other) => (
                <Link
                  key={other.id}
                  href={`/events/${other.slug}`}
                  className="group bg-white border-2 border-[#142B45] shadow-[6px_6px_0px_#142B45] hover:shadow-[6px_6px_0px_#368B9E] p-6 flex items-center justify-between gap-4 transition-all"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#2B468B] font-bold">
                      {[other.category, other.prize].filter(Boolean).join(" · ")}
                    </p>
                    <h3 className="font-display text-2xl font-extrabold text-[#142B45] group-hover:text-[#368B9E] transition-colors break-words">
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
