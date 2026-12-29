import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Admin · TAKSH 2027",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-screen bg-[#EBF3F1] text-[#142B45]">
      <header className="border-b-2 border-[#142B45]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/admin" className="flex items-center gap-3">
            <Image
              src="/TAKSH_WEB_DESIGN_KIT/02_full_lockup_horizontal/lockup_transparent_black.svg"
              alt="TAKSH"
              width={1490}
              height={420}
              className="h-6 w-auto"
            />
            <span className="font-semibold">Admin</span>
          </Link>
          <Link
            href="/events"
            className="text-sm font-semibold underline underline-offset-4"
          >
            View website
          </Link>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <Suspense fallback={<p>Loading…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
