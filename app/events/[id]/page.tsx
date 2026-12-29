import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Mail,
  Phone,
  Plus,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { EventPoster } from "@/components/EventPoster";
import { EventTabs } from "@/components/EventTabs";
import { RegisterLink } from "@/components/RegisterLink";
import { TakshFooter } from "@/components/TakshFooter";
import { contactHref, dateBadge } from "@/lib/event-form";
import { getEvents } from "@/lib/events";

// Without this, the first visit after an admin change can show the event as it was at build time.
export const ensureStatic = "navigation";

type Props = { params: Promise<{ id: string }> };

const SECTIONS = [
  { id: "timeline", label: "Stages & Timeline" },
  { id: "about", label: "About" },
  { id: "prizes", label: "Prizes" },
  { id: "announcements", label: "Announcements" },
  { id: "contact", label: "Contact" },
  { id: "qa", label: "Q&A" },
];

const CARD = "rounded-2xl border border-[#142B45]/20 bg-white";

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

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="!scroll-mt-28 lg:!scroll-mt-20 border-t border-[#142B45]/15 py-8 sm:py-10 space-y-6"
    >
      <h2 className="border-l-4 border-[#2B468B] pl-4 sm:pl-6 text-xl sm:text-2xl font-bold break-words">
        {title}
      </h2>
      <div className="px-5 sm:px-7 [overflow-wrap:anywhere]">{children}</div>
    </section>
  );
}

/** Blank lines separate blocks. Lines that start with "•" become a list, and the line above them its heading. */
function AboutText({ text }: { text: string }) {
  return text.split(/\n\s*\n/).map((block, idx) => {
    const lines = block.split("\n").filter((line) => line.trim());
    const bullets = lines.filter((line) => line.trim().startsWith("•"));
    const plain = lines.filter((line) => !line.trim().startsWith("•"));
    return (
      <div key={idx} className="space-y-3">
        {plain.map((line, i) =>
          bullets.length > 0 ? (
            <h3 key={i} className="pt-2 text-lg font-bold">
              {line}
            </h3>
          ) : (
            <p key={i}>{line}</p>
          )
        )}
        {bullets.length > 0 && (
          <ul className="list-disc pl-5 space-y-2 marker:text-[#368B9E]">
            {bullets.map((line, i) => (
              <li key={i}>{line.trim().slice(1).trim()}</li>
            ))}
          </ul>
        )}
      </div>
    );
  });
}

export default async function EventDetailPage({ params }: Props) {
  const { id } = await params;
  const events = await getEvents();
  const event = events.find((e) => e.slug === id);
  if (!event) notFound();

  const otherEvents = events.filter((e) => e.id !== event.id);

  return (
    <div className="min-h-screen bg-[#EBF3F1] text-[#142B45]">
      <header className="sticky top-0 z-30 bg-[#EBF3F1] border-b border-[#142B45]/20">
        <div className="max-w-[90rem] mx-auto lg:px-8 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="h-14 lg:h-16 px-5 sm:px-8 lg:px-0 flex items-center justify-between gap-6">
            <Link href="/" className="shrink-0 py-2">
              <Image
                src="/TAKSH_WEB_DESIGN_KIT/02_full_lockup_horizontal/lockup_transparent_black.svg"
                alt="TAKSH 2027"
                width={1490}
                height={420}
                className="h-6 w-auto"
              />
            </Link>
            <Link
              href="/events"
              className="lg:hidden inline-flex items-center gap-2 min-h-11 text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              All events
            </Link>
          </div>
          <EventTabs sections={SECTIONS} />
          <Link
            href="/events"
            className="hidden lg:inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap hover:text-[#2B468B]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            All events
          </Link>
        </div>
      </header>

      <div className="max-w-[90rem] mx-auto px-4 sm:px-8 py-5 sm:py-8 grid lg:grid-cols-[minmax(0,1fr)_20rem] gap-6 lg:gap-9 items-start">
        <main className="min-w-0 space-y-4">
          <div className="relative aspect-[16/9] sm:aspect-[5/2] rounded-2xl overflow-hidden bg-[#CFE5E5]">
            <EventPoster
              event={event}
              sizes="(max-width: 1024px) 100vw, 1020px"
              preload
            />
          </div>

          <div className={`${CARD} border-t-4 border-t-[#2B468B]`}>
            <div className="p-5 sm:p-7 space-y-5">
              <div className="space-y-2">
                <h1 className="font-display text-[clamp(1.5rem,6.4vw,2.25rem)] font-extrabold tracking-[-0.02em] leading-tight break-words">
                  {event.name}
                </h1>
                <p className="font-semibold">
                  Newton School of Technology, Pune
                </p>
                {event.tagline && (
                  <p className="text-[#142B45]/80">{event.tagline}</p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                <div className="space-y-4 min-w-0">
                  {event.details && (
                    <div className="flex items-center gap-3">
                      <span className="grid place-items-center w-11 h-11 shrink-0 rounded-xl border border-[#142B45]/20">
                        <Users className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold">Team and format</p>
                        <p className="text-[#142B45]/80">{event.details}</p>
                      </div>
                    </div>
                  )}
                  {event.category && (
                    <p className="inline-block rounded-lg bg-[#EBF3F1] px-3 py-2 text-sm font-semibold">
                      {event.category}
                    </p>
                  )}
                </div>
                {event.prize && (
                  <div className="flex items-center gap-4 rounded-xl bg-[#A6EDFF] px-5 py-3 sm:shrink-0">
                    <div>
                      <p className="text-sm font-semibold">Prizes worth</p>
                      <p className="text-xl font-extrabold">{event.prize}</p>
                    </div>
                    <Trophy className="w-8 h-8 ml-auto" aria-hidden="true" />
                  </div>
                )}
              </div>
            </div>

            <Section id="timeline" title="Stages and timeline">
              {event.schedule.length > 0 ? (
                <ol>
                  {event.schedule.map((item, idx) => {
                    const date = dateBadge(item.detail);
                    return (
                      <li
                        key={idx}
                        className="group relative flex gap-4 pb-6 last:pb-0"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute left-[1.375rem] top-12 bottom-0 border-l-2 border-dashed border-[#142B45]/25 group-last:hidden"
                        />
                        <span
                          aria-hidden="true"
                          className="w-11 h-12 shrink-0 rounded-lg border border-[#142B45]/25 overflow-hidden text-center font-bold bg-white"
                        >
                          {date ? (
                            <>
                              <span className="block bg-[#142B45] text-white text-xs leading-5">
                                {date.month}
                              </span>
                              <span className="block leading-7">{date.day}</span>
                            </>
                          ) : (
                            <span className="block leading-[2.875rem]">
                              {idx + 1}
                            </span>
                          )}
                        </span>
                        <div className="min-w-0 flex-1 rounded-xl border border-[#142B45]/20 p-4 sm:px-5">
                          <h3 className="text-lg font-bold">{item.title}</h3>
                          {item.detail && (
                            <p className="text-[#142B45]/80">{item.detail}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <Empty>The schedule will be announced soon.</Empty>
              )}
            </Section>

            <Section id="about" title={`About ${event.name}`}>
              <div className="space-y-5 leading-relaxed text-[#142B45]/90">
                <AboutText text={event.about || event.summary} />
                <h3 className="pt-3 text-lg font-bold">Rules and eligibility</h3>
                {event.rules.length > 0 ? (
                  <ul className="space-y-3">
                    {event.rules.map((rule, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <Check
                          className="w-5 h-5 text-[#368B9E] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span className="min-w-0">{rule}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>The rules will be announced soon.</Empty>
                )}
              </div>
            </Section>

            <Section id="prizes" title="Rewards and prizes">
              <p className="mb-4 text-[#142B45]/80">
                Prize pool: {event.prize || "to be announced"}
              </p>
              <ul className="space-y-3">
                {event.prizes.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-stretch rounded-xl border border-[#142B45]/20 overflow-hidden"
                  >
                    <span className="grid place-items-center w-16 sm:w-24 shrink-0 bg-[#CFE5E5]">
                      <Trophy className="w-6 h-6" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 p-4 sm:px-6">
                      <h3 className="text-lg font-bold">{item.title}</h3>
                      <p className="text-[#142B45]/80">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="announcements" title="Announcements">
              {event.announcements.length > 0 ? (
                <ul className="space-y-3">
                  {event.announcements.map((item, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl border border-[#142B45]/20 p-4 sm:px-5"
                    >
                      <h3 className="text-lg font-bold">{item.title}</h3>
                      <p className="text-[#142B45]/80 leading-relaxed whitespace-pre-line">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>There are no announcements yet.</Empty>
              )}
            </Section>

            <Section id="contact" title="Contact the organisers">
              {event.contacts.length > 0 ? (
                <ul className="grid sm:grid-cols-2 gap-3">
                  {event.contacts.map((item, idx) => {
                    const href = contactHref(item.detail);
                    const Icon = href?.startsWith("tel:")
                      ? Phone
                      : href?.startsWith("mailto:")
                        ? Mail
                        : User;
                    const row = (
                      <>
                        <span className="grid place-items-center w-11 h-11 shrink-0 rounded-xl bg-white">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold">{item.title}</span>
                          <span className="block text-sm [overflow-wrap:anywhere]">
                            {item.detail}
                          </span>
                        </span>
                      </>
                    );
                    return (
                      <li key={idx}>
                        {href ? (
                          <a
                            href={href}
                            className="flex items-center gap-3 h-full rounded-xl bg-[#EBF3F1] hover:bg-[#CFE5E5] p-3 transition-colors"
                          >
                            {row}
                            <ArrowUpRight
                              className="w-5 h-5 shrink-0"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          <div className="flex items-center gap-3 h-full rounded-xl bg-[#EBF3F1] p-3">
                            {row}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <Empty>Contact details will be added soon.</Empty>
              )}
            </Section>

            <Section id="qa" title="Questions and answers">
              {event.faqs.length > 0 ? (
                <div className="rounded-xl border border-[#142B45]/20 divide-y divide-[#142B45]/20 overflow-hidden">
                  {event.faqs.map((item, idx) => (
                    <details key={idx} className="group">
                      <summary className="flex items-center justify-between gap-4 px-4 sm:px-5 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-bold hover:bg-[#EBF3F1]">
                        {item.title}
                        <Plus
                          className="w-5 h-5 shrink-0 transition-transform group-open:rotate-45"
                          aria-hidden="true"
                        />
                      </summary>
                      <p className="px-4 sm:px-5 pb-5 text-[#142B45]/85 leading-relaxed whitespace-pre-line">
                        {item.detail}
                      </p>
                    </details>
                  ))}
                </div>
              ) : (
                <Empty>Questions and answers will be added soon.</Empty>
              )}
            </Section>
          </div>
        </main>

        <aside className="min-w-0 space-y-6 lg:sticky lg:top-24">
          <div className={`${CARD} hidden lg:block p-5 space-y-4`}>
            <div>
              <p className="text-lg font-bold">
                {event.unstop_url ? "Think you've got it?" : "Get ready"}
              </p>
              <p className="text-sm text-[#142B45]/80">
                {event.unstop_url
                  ? "Register for this event on Unstop."
                  : "The Unstop link will be here when registration opens."}
              </p>
            </div>
            <RegisterLink event={event} className="w-full rounded-full" />
            {event.contacts.length > 0 && (
              <p className="border-t border-[#142B45]/15 pt-4 text-sm">
                Have a question?{" "}
                <a
                  href="#contact"
                  className="font-bold text-[#2B468B] underline underline-offset-4"
                >
                  Ask the organisers
                </a>
              </p>
            )}
          </div>

          {otherEvents.length > 0 && (
            <div className={`${CARD} overflow-hidden`}>
              <h2 className="bg-[#CFE5E5] px-5 py-3 font-bold">Other events</h2>
              <ul className="divide-y divide-[#142B45]/15">
                {otherEvents.map((other) => (
                  <li key={other.id}>
                    <Link
                      href={`/events/${other.slug}`}
                      className="flex items-center gap-4 p-4 hover:bg-[#EBF3F1] transition-colors"
                    >
                      <span className="relative w-14 h-14 shrink-0 rounded-xl overflow-hidden bg-[#CFE5E5]">
                        <EventPoster event={other} sizes="56px" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-bold break-words">
                          {other.name}
                        </span>
                        <span className="block text-sm text-[#142B45]/80">
                          {[other.category, other.prize]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Phones and tablets: registration stays in reach. */}
      <div className="lg:hidden sticky bottom-0 z-20 border-t border-[#142B45]/20 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <RegisterLink event={event} className="w-full rounded-full" />
      </div>
      {/* After the sticky bar, so the bar never covers the footer. */}
      <TakshFooter />
    </div>
  );
}
