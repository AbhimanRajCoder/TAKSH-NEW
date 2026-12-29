import type { Metadata } from "next";
import { EventCard } from "@/components/EventCard";
import { Navbar } from "@/components/Navbar";
import { RegisterPanel } from "@/components/RegisterPanel";
import { TakshFooter } from "@/components/TakshFooter";
import { getEvents } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events · TAKSH 2027",
  description:
    "Every TAKSH 2027 event at Newton School of Technology, Pune. See prizes, schedules and rules, then register on Unstop.",
};

export default async function EventsPage() {
  const events = await getEvents();

  return (
    <div className="min-h-screen bg-[#EBF3F1] text-[#142B45]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 sm:px-10 pt-32 sm:pt-40 pb-20 sm:pb-28 space-y-12">
        <div className="space-y-4">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#2B468B]">
            29 January 2027 · NST Pune
          </p>
          <h1 className="font-display text-5xl sm:text-7xl font-extrabold tracking-[-0.04em] leading-[0.94]">
            Events
          </h1>
          <p className="text-base sm:text-lg text-[#142B45]/80 max-w-xl leading-relaxed">
            Pick your challenge. Open an event for its schedule, prizes and
            rules.
          </p>
        </div>

        {events.length > 0 ? (
          <div className="space-y-6">
            <RegisterPanel events={events} />
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <p className="bg-white pop-box p-8 text-lg">
            Events will be announced soon.
          </p>
        )}
      </main>
      <TakshFooter />
    </div>
  );
}
