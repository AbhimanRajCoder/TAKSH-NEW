import type { Metadata } from "next";
import {
  Syne,
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "TAKSH 2027",
  description:
    "TAKSH 2027 E-Summit · 29 January 2027 · Newton School of Technology, Pune. Organised by Shark Sphere.",
  openGraph: {
    title: "TAKSH 2027",
    description:
      "TAKSH 2027 E-Summit · 29 January 2027 · Newton School of Technology, Pune. Organised by Shark Sphere.",
    images: ["/TAKSH_WEB_DESIGN_KIT/05_social_and_og/og-image-midnight-1200x630.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${syne.variable} ${cormorant.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-[#081321] text-[#EDF5FA] font-sans selection:bg-[#A6EDFF]/20 selection:text-[#A6EDFF]"
      >
        {children}
      </body>
    </html>
  );
}
