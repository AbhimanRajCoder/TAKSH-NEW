"use client";

import { useEffect, useRef, useState } from "react";

/** Section links that mark the section on screen. */
export function EventTabs({
  sections,
}: {
  sections: { id: string; label: string }[];
}) {
  const [active, setActive] = useState("");
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((e) => e.isIntersecting);
        if (entry) setActive(entry.target.id);
      },
      // A thin band near the top of the screen, so one section matches at a time.
      { rootMargin: "-25% 0px -74% 0px" }
    );
    sections.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [sections]);

  // On phones the tabs scroll sideways, so keep the active one in view.
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (list && tab) {
      list.scrollTo({ left: tab.offsetLeft - list.clientWidth / 3, behavior: "smooth" });
    }
  }, [active]);

  return (
    <nav aria-label="Event sections" className="min-w-0">
      <ul
        ref={listRef}
        className="relative flex gap-5 lg:gap-7 overflow-x-auto [scrollbar-width:none] px-5 sm:px-8 lg:px-0"
      >
        {sections.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "true" : undefined}
              className={`flex items-center h-12 lg:h-16 border-b-[3px] text-sm font-semibold whitespace-nowrap transition-colors ${
                active === id
                  ? "border-[#2B468B] text-[#2B468B]"
                  : "border-transparent text-[#142B45]/80 hover:text-[#2B468B]"
              }`}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
