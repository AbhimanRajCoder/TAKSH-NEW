import { ArrowUpRight, Clock } from "lucide-react";
import type { TakshEvent } from "@/lib/events";

/** Registration is on Unstop only. Without a link, this is a status and not a button. */
export function RegisterLink({
  event,
  className = "",
}: {
  event: Pick<TakshEvent, "name" | "unstop_url">;
  className?: string;
}) {
  const base = `inline-flex items-center justify-center gap-2 min-h-11 text-sm font-bold ${className}`;

  if (!event.unstop_url) {
    return (
      <span className={`${base} bg-[#CFE5E5] text-[#142B45] px-4 py-2`}>
        <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
        Registration opens soon
      </span>
    );
  }
  return (
    <a
      href={event.unstop_url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Register for ${event.name} on Unstop (opens in a new tab)`}
      className={`${base} rounded-full bg-[#142B45] hover:bg-[#2B468B] text-white px-6 py-2.5 transition-colors`}
    >
      <span>Register on Unstop</span>
      <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
    </a>
  );
}
