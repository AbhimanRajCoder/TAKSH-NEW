"use client";

const DEFAULT_ITEMS = [
  "TAKSH '27",
  "ANCIENT ROOTS · FUTURE FOUNDERS",
  "29 JAN 2027 · NST PUNE",
  "₹2,00,000 PRIZE POOL",
  "3 NATIONAL COMPETITIONS",
  "6-MONTH STARTUP FOUNDRY",
  "SHARK SPHERE",
];

interface ColdMarqueeTickerProps {
  items?: string[];
  variant?: "teal" | "ink";
}

export function ColdMarqueeTicker({
  items = DEFAULT_ITEMS,
  variant = "teal",
}: ColdMarqueeTickerProps) {
  const styles =
    variant === "ink"
      ? "bg-[#142B45] text-[#A6EDFF] border-[#142B45]"
      : "bg-[#368B9E] text-[#EDF5FA] border-[#142B45]";

  return (
    <div
      className={`relative z-20 w-full overflow-hidden border-y-2 py-2.5 ${styles}`}
    >
      <div className="flex w-max animate-marquee whitespace-nowrap">
        {[...items, ...items].map((text, idx) => (
          <span
            key={idx}
            className="mx-6 font-mono text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-6"
          >
            <span>{text}</span>
            <span className={variant === "ink" ? "text-[#EDF5FA]" : "text-[#A6EDFF]"}>
              ❄
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
