import Image from "next/image";
import type { TakshEvent } from "@/lib/events";

/** Fills its parent. Shows the event name if there is no poster. */
export function EventPoster({
  event,
  sizes,
  preload,
}: {
  event: Pick<TakshEvent, "name" | "poster_url">;
  sizes: string;
  preload?: boolean;
}) {
  if (!event.poster_url) {
    return (
      <div className="absolute inset-0 flex items-center justify-center p-6 text-center font-display text-3xl font-extrabold text-[#142B45]/60">
        {event.name}
      </div>
    );
  }
  return (
    <Image
      src={event.poster_url}
      alt={`${event.name} poster`}
      fill
      preload={preload}
      sizes={sizes}
      className="object-cover"
    />
  );
}
