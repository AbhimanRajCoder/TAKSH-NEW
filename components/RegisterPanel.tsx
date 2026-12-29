import Link from "next/link";
import { RegisterLink } from "@/components/RegisterLink";
import type { TakshEvent } from "@/lib/events";

/** Every "Register" button on the site opens /events#register. */
export function RegisterPanel({ events }: { events: TakshEvent[] }) {
  return (
    <section
      id="register"
      aria-labelledby="register-heading"
      className="!scroll-mt-24 bg-white pop-box-teal"
    >
      <div className="px-5 sm:px-8 py-6 border-b-2 border-[#142B45]">
        <h2
          id="register-heading"
          className="font-display text-2xl sm:text-3xl font-extrabold"
        >
          Register
        </h2>
        <p className="mt-1 text-[#142B45]/80">
          Choose your event. You complete the registration on Unstop.
        </p>
      </div>
      <ul className="divide-y-2 divide-[#142B45]/15">
        {events.map((event) => (
          <li
            key={event.id}
            className="px-5 sm:px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="min-w-0">
              <h3 className="text-lg sm:text-xl font-bold break-words">
                {event.name}
              </h3>
              <p className="text-sm text-[#142B45]/80">
                {[event.prize, event.details].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <RegisterLink event={event} />
              <Link
                href={`/events/${event.slug}`}
                aria-label={`View details of ${event.name}`}
                className="inline-flex items-center min-h-11 rounded-full border-2 border-[#142B45] hover:bg-[#A6EDFF] text-sm font-bold px-5 transition-colors"
              >
                View details
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
