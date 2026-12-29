"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/** Opens the event cards, where each event has its Unstop button. */
export function RegisterNowLink({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <Link
      href="/events#register"
      // Next.js does not scroll again if the address is already /events#register.
      onClick={() => document.getElementById("register")?.scrollIntoView()}
      className={className}
    >
      {children}
    </Link>
  );
}
