import { ArrowUpRight } from "lucide-react";
import type { TakshEvent } from "@/lib/events";

/** Registration is on Unstop only. Without a link, the button says that registration is not open. */
export function RegisterLink({
  event,
  className = "",
}: {
  event: Pick<TakshEvent, "name" | "unstop_url">;
  className?: string;
}) {
  const base = `inline-flex items-center justify-center gap-1.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider px-5 py-2.5 ${className}`;

  if (!event.unstop_url) {
    return (
      <span className={`${base} border-2 border-dashed border-[#142B45]/50 text-[#142B45]/75`}>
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
      className={`${base} bg-[#142B45] hover:bg-[#368B9E] text-[#EDF5FA] transition-colors`}
    >
      <span>Register on Unstop</span>
      <ArrowUpRight className="w-3.5 h-3.5" />
    </a>
  );
}
