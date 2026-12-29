import type { Metadata } from "next";
import Image from "next/image";
import { Baskervville } from "next/font/google";
import { MessageCircle, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TakshFooter } from "@/components/TakshFooter";
import { SPONSORS } from "@/lib/taksh-data";

export const metadata: Metadata = {
  title: "Sponsors · TAKSH 2027",
  description:
    "Call for sponsorships: partner with TAKSH 2027, the official Entrepreneurship Summit of Newton School of Technology, Pune.",
};

const CONTACTS = [
  {
    role: "Partnerships Head",
    name: "Rameez Rahman",
    phone: "+91 93018 04524",
    tint: "border-[#CBD4F4]",
    accent: "text-[#3E51D6]",
  },
  {
    role: "Events Head",
    name: "Yasir Eqbal",
    phone: "+91 82352 23676",
    tint: "border-[#F2C4B4]",
    accent: "text-[#BC5238]",
  },
];

const CHANNELS = [
  {
    label: "Email",
    value: "taksh@shark-sphere.com",
    href: `mailto:taksh@shark-sphere.com?subject=${encodeURIComponent("TAKSH 2027 sponsorship")}`,
  },
  {
    label: "Instagram",
    value: "@taksh.esummit",
    href: "https://www.instagram.com/taksh.esummit/",
  },
  {
    label: "Website",
    value: "taksh.shark-sphere.com",
    href: "https://taksh.shark-sphere.com",
  },
];

// The page follows the sponsorship one-pager (PDF). Its fonts, Baskerville and Helvetica Neue,
// ship with Apple devices only, so other devices get Baskervville and Arial.
const baskervville = Baskervville({
  variable: "--font-baskervville",
  subsets: ["latin"],
  weight: ["600"],
  style: ["normal", "italic"],
});

const ART = "/sponsorship/arch.webp";
const SANS = '[font-family:"Helvetica_Neue",Helvetica,Arial,sans-serif]';
const SERIF = "[font-family:Baskerville,var(--font-baskervville),serif]";
const LABEL = "text-[0.8em] font-bold uppercase";
const CARD = "rounded-[1em] border-2 bg-white/94";
const CONTACT_BUTTON =
  "inline-flex items-center gap-1.5 min-h-11 lg:min-h-0 rounded-full border border-current px-4 py-1.5 text-[0.9em] font-bold hover:bg-[#2A3BA8] hover:text-white transition-colors";

export default function SponsorsPage() {
  return (
    <div className="min-h-screen bg-[#FBF7F0] text-[#1B2030]">
      <Navbar />
      <main
        className={`${baskervville.variable} ${SANS} relative overflow-hidden lg:pt-10`}
      >
        {/* From lg this is the PDF page: same proportions, and all type scales with its width. */}
        <div className="relative @container mx-auto lg:max-w-[1100px] lg:aspect-[1056/1402]">
          {/* Mirrored, blurred copies carry the glow to the edges of wide screens. */}
          <div className="hidden lg:block absolute inset-y-0 -inset-x-full origin-top scale-y-[1.02] blur-xl">
            {["left-0 -scale-x-100", "left-1/3", "left-2/3 -scale-x-100"].map(
              (place) => (
                <div key={place} className={`absolute inset-y-0 w-1/3 ${place}`}>
                  <Image src={ART} alt="" fill sizes="1100px" />
                </div>
              )
            )}
          </div>
          <Image
            src={ART}
            alt=""
            fill
            sizes="(max-width: 1024px) 200vw, 1100px"
            className="object-cover object-bottom max-lg:[mask-image:linear-gradient(transparent_45%,#000_65%)] lg:[mask-image:linear-gradient(to_right,transparent,#000_2%,#000_98%,transparent)]"
          />
          {/* Below lg the page is taller than the artwork, so the arch is a separate layer that starts above the title. */}
          <div className="lg:hidden absolute inset-0 overflow-hidden">
            <Image
              src={ART}
              alt=""
              width={1056}
              height={1402}
              sizes="1000px"
              className="absolute left-1/2 -translate-x-1/2 top-10 w-[800px] sm:-top-9 sm:w-[1000px] h-auto max-w-none [mask-image:linear-gradient(#000_45%,transparent_60%)]"
            />
          </div>

          <div className="relative lg:absolute lg:inset-0 px-6 lg:px-0 pt-32 lg:pt-0 pb-14 lg:pb-0 text-base lg:text-[1.634cqw] leading-normal text-center">
            <header className="lg:absolute lg:inset-x-0 lg:top-[7.4%] flex flex-col items-center">
              <Image
                src="/sponsorship/taksh.webp"
                alt="TAKSH"
                width={1200}
                height={194}
                sizes="(max-width: 1024px) 240px, 382px"
                className="w-60 lg:w-[34.7cqw] h-auto"
              />
              <span className="mt-[1.7em] w-[7.6em] border-t-2 border-[#E78970]" />
              <Image
                src="/sponsorship/shark-sphere.webp"
                alt=""
                width={192}
                height={268}
                sizes="48px"
                className="mt-[1.1em] w-[2em] h-auto"
              />
              <p className="mt-[0.7em] text-[0.94em] font-bold uppercase tracking-[0.17em]">
                Shark Sphere
              </p>
              <p className="text-[0.8em] text-[#50586A]">
                Official Entrepreneurship Cell of NST, Pune
              </p>
              <p className="mt-[0.3em] text-[0.9em] italic text-[#3E51D6]">
                presents
              </p>
            </header>

            <div className="mt-28 lg:mt-0 lg:absolute lg:inset-x-[18%] lg:top-[34.6%]">
              <p className={`${LABEL} text-balance text-[#3E51D6]`}>
                TAKSH E-Summit &apos;27 · NST&nbsp;Pune · 29&nbsp;January&nbsp;2027
              </p>
              <h1
                className={`${SERIF} mt-[0.55em] lg:mt-[0.45em] text-[min(8.4vw,3.265em)] lg:text-[3.265em] font-semibold leading-tight text-[#2A3BA8] lg:whitespace-nowrap`}
              >
                Call for Sponsorships
              </h1>
              <p className={`${SERIF} text-[1.378em] italic text-[#D66D52]`}>
                “Apogee of Ambition”
              </p>
              <p className="mt-[0.4em] max-w-xl lg:max-w-none mx-auto leading-[1.536] text-[#50586A]">
                Partner with the official Entrepreneurship Summit of Newton
                School of Technology, Pune. Reach out to our team for
                partnership decks, custom deliverables, and sponsorship
                opportunities.
              </p>
            </div>

            <section
              aria-labelledby="contacts"
              className="mt-14 lg:mt-0 lg:absolute lg:inset-x-[10.6%] lg:top-[53.3%]"
            >
              <h2 id="contacts" className={`${LABEL} text-[#3E51D6]`}>
                Direct sponsorship contacts
              </h2>
              <ul className="mt-[0.7em] grid sm:grid-cols-2 gap-5 lg:gap-[4.9cqw]">
                {CONTACTS.map(({ role, name, phone, tint, accent }) => {
                  const digits = phone.replace(/\D/g, "");
                  return (
                    <li
                      key={name}
                      className={`${CARD} ${tint} px-4 py-6 lg:py-[1.2em]`}
                    >
                      <p className={`${LABEL} ${accent}`}>{role}</p>
                      <h3
                        className={`${SERIF} mt-[0.3em] text-[1.684em] font-semibold leading-tight`}
                      >
                        {name}
                      </h3>
                      <p className="mt-[0.2em] text-[1.12em] text-[#50586A]">
                        {phone}
                      </p>
                      <div
                        className={`mt-[0.8em] flex flex-wrap justify-center gap-2.5 ${accent}`}
                      >
                        <a
                          href={`tel:+${digits}`}
                          aria-label={`Call ${name}`}
                          className={CONTACT_BUTTON}
                        >
                          <Phone className="w-[1em] h-[1em]" />
                          Call
                        </a>
                        <a
                          href={`https://wa.me/${digits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${name} (opens in a new tab)`}
                          className={CONTACT_BUTTON}
                        >
                          <MessageCircle className="w-[1em] h-[1em]" />
                          WhatsApp
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section
              aria-labelledby="channels"
              className={`${CARD} border-[#CBD4F4] mt-5 lg:mt-0 px-4 py-6 lg:py-[1.6em] lg:absolute lg:inset-x-[16.1%] lg:top-[71.2%]`}
            >
              <h2 id="channels" className={`${LABEL} text-[#3E51D6]`}>
                Official channels
              </h2>
              <ul className="mt-[0.7em] text-[1.143em]">
                {CHANNELS.map(({ label, value, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      {...(href.startsWith("https:") && {
                        target: "_blank",
                        rel: "noopener noreferrer",
                      })}
                      className="inline-block py-2.5 lg:py-[0.1em] hover:text-[#3E51D6] hover:underline underline-offset-4"
                    >
                      <strong>{label}:</strong> {value}
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-10 lg:mt-0 lg:absolute lg:inset-x-[17.6%] lg:top-[86.3%]">
              <div className="flex items-center justify-center gap-[3.4em]">
                <Image
                  src="/sponsorship/shark-sphere.webp"
                  alt="Shark Sphere"
                  width={192}
                  height={268}
                  sizes="48px"
                  className="w-[1.9em] h-auto"
                />
                <Image
                  src="/sponsorship/nst.webp"
                  alt="Newton School of Technology"
                  width={472}
                  height={130}
                  sizes="160px"
                  className="w-[8.8em] h-auto"
                />
              </div>
              <p className="mt-[1.8em] border-t border-[#E2D9CE] pt-[0.8em] text-[0.8em] text-[#50586A]">
                Organised by <strong className="text-[#1B2030]">Shark Sphere</strong>{" "}
                — Official Entrepreneurship Cell of Newton School of Technology,
                Pune.
              </p>
            </div>
          </div>
        </div>

        {SPONSORS.length > 0 && (
          <ul className="relative max-w-[1100px] mx-auto px-6 py-14 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-center">
            {SPONSORS.map((sponsor) => (
              <li key={sponsor.name}>
                <a
                  href={sponsor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${CARD} block h-full border-[#CBD4F4] hover:border-[#3E51D6] transition-colors p-5 space-y-4`}
                >
                  <div className="relative h-24">
                    <Image
                      src={sponsor.logo}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-contain"
                    />
                  </div>
                  <div>
                    <h2 className={`${SERIF} text-xl font-semibold`}>
                      {sponsor.name}
                    </h2>
                    <p className="text-xs font-bold uppercase text-[#3E51D6]">
                      {sponsor.tier}
                    </p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}
      </main>
      <TakshFooter />
    </div>
  );
}
