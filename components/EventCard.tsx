import Link from "next/link";
import { EventPoster } from "@/components/EventPoster";
import { RegisterLink } from "@/components/RegisterLink";
import type { TakshEvent } from "@/lib/events";

export function EventCard({ event }: { event: TakshEvent }) {
  return (
    <article className="bg-[#EBF3F1] pop-box-teal grid lg:grid-cols-12 items-center lg:items-stretch overflow-hidden min-w-0">
      <div className="lg:col-span-3 min-w-0 relative aspect-[4/5] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-64 bg-[#CFE5E5]/60 border-b-2 lg:border-b-0 lg:border-r-2 border-[#142B45] overflow-hidden">
        <EventPoster event={event} sizes="(max-width: 1024px) 100vw, 25vw" />
      </div>

      <div className="lg:col-span-5 min-w-0 p-5 sm:p-8 space-y-3 self-center">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#368B9E] font-bold">
            {event.category}
          </span>
          {event.prize && (
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 bg-[#A6EDFF] border border-[#142B45] text-[#142B45]">
              {event.prize}
            </span>
          )}
        </div>
        <h3 className="font-display text-2xl sm:text-4xl font-extrabold text-[#142B45] break-words">
          {event.name}
        </h3>
        <p className="font-serif italic text-lg sm:text-xl text-[#2B468B]">
          {event.tagline}
        </p>
        <p className="text-sm text-[#142B45]/80">{event.summary}</p>
      </div>

      <div className="lg:col-span-4 min-w-0 p-5 sm:p-8 border-t-2 lg:border-t-0 lg:border-l-2 border-[#142B45] flex flex-col justify-between gap-4 bg-[#EBF3F1]">
        <div className="space-y-2">
          {event.schedule.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-xs border-b border-[#142B45]/15 pb-1.5"
            >
              <span className="font-medium">
                <span className="font-mono text-[#368B9E] mr-1">
                  {String(idx + 1).padStart(2, "0")}.
                </span>
                {item.title}
              </span>
              <span className="font-mono text-[10px] uppercase text-[#2B468B]">
                {item.detail}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 pt-2">
          <RegisterLink event={event} />
          <Link
            href={`/events/${event.slug}`}
            aria-label={`View details of ${event.name}`}
            className="inline-flex items-center justify-center min-h-11 rounded-full border-2 border-[#142B45] hover:bg-[#A6EDFF] text-[#142B45] text-sm font-bold px-5 transition-colors"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
