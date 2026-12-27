"use client";

import { useState } from "react";
import { ArrowUpRight, CheckCircle2, X } from "lucide-react";

interface RegistrationModalProps {
  isOpen: boolean;
  initialMode?: "attendee" | "startup";
  initialTrack?: string;
  onClose: () => void;
}

export function RegistrationModal({
  isOpen,
  initialMode = "attendee",
  initialTrack = "General Summit Pass",
  onClose,
}: RegistrationModalProps) {
  const [mode, setMode] = useState<"attendee" | "startup">(initialMode);
  const [track, setTrack] = useState(initialTrack);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081321]/85 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Register for TAKSH 2027"
    >
      <div className="relative w-full max-w-lg max-h-[90svh] overflow-y-auto cold-glass rounded-3xl p-6 sm:p-8 border border-[#A6EDFF]/25 shadow-2xl text-[#EDF5FA]">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#304D78] text-[#83BBD4] hover:text-[#A6EDFF] hover:border-[#A6EDFF] transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {!submitted ? (
          <>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A6EDFF]">
              29 January 2027 · NST Pune
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Register for TAKSH 2027
            </h2>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#081321]/70 border border-[#304D78] mt-5">
              <button
                type="button"
                onClick={() => setMode("attendee")}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === "attendee"
                    ? "bg-[#A6EDFF] text-[#081321]"
                    : "text-[#83BBD4] hover:text-[#EDF5FA]"
                }`}
              >
                Attendee / Competition
              </button>
              <button
                type="button"
                onClick={() => setMode("startup")}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === "startup"
                    ? "bg-[#A6EDFF] text-[#081321]"
                    : "text-[#83BBD4] hover:text-[#EDF5FA]"
                }`}
              >
                Startup Application
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="mt-5 space-y-4"
            >
              <input
                required
                type="text"
                placeholder={
                  mode === "attendee"
                    ? "Full Name"
                    : "Founder / Startup Name"
                }
                className="w-full rounded-xl bg-[#081321]/75 border border-[#304D78] focus:border-[#A6EDFF] focus:outline-none px-4 py-3 text-base sm:text-sm text-[#EDF5FA] placeholder:text-[#83BBD4]/50"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  className="w-full rounded-xl bg-[#081321]/75 border border-[#304D78] focus:border-[#A6EDFF] focus:outline-none px-4 py-3 text-base sm:text-sm text-[#EDF5FA] placeholder:text-[#83BBD4]/50"
                />
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="w-full rounded-xl bg-[#081321]/90 border border-[#304D78] focus:border-[#A6EDFF] focus:outline-none px-3 py-3 text-base sm:text-sm text-[#EDF5FA]"
                >
                  {mode === "attendee" ? (
                    <>
                      <option value="General Summit Pass">
                        General Summit Pass
                      </option>
                      <option value="VentureForge">
                        VentureForge (₹1,00,000)
                      </option>
                      <option value="BrandStorm">BrandStorm (₹40,000)</option>
                    </>
                  ) : (
                    <>
                      <option value="Investor Arena">Investor Arena</option>
                      <option value="Startup Dealroom">Startup Dealroom</option>
                      <option value="Emerging Ventures Showcase">
                        Emerging Ventures Showcase
                      </option>
                      <option value="Mentor Hours">Mentor Hours</option>
                    </>
                  )}
                </select>
              </div>
              <input
                required
                type="text"
                placeholder={
                  mode === "attendee"
                    ? "Institution / Organisation"
                    : "One-line Venture Summary"
                }
                className="w-full rounded-xl bg-[#081321]/75 border border-[#304D78] focus:border-[#A6EDFF] focus:outline-none px-4 py-3 text-base sm:text-sm text-[#EDF5FA] placeholder:text-[#83BBD4]/50"
              />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#A6EDFF] hover:bg-[#EDF5FA] text-[#081321] font-bold text-xs uppercase tracking-widest py-3 transition-colors cursor-pointer"
              >
                <span>
                  {mode === "attendee"
                    ? "Confirm Registration"
                    : "Submit Startup Interest"}
                </span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-11 h-11 text-[#A6EDFF] mx-auto" />
            <h3 className="font-display text-2xl font-bold">
              You&apos;re on the TAKSH 2027 list.
            </h3>
            <p className="text-sm text-[#83BBD4]">
              Interest recorded for{" "}
              <span className="text-[#EDF5FA] font-medium">{track}</span>. Shark
              Sphere will reach out with next steps.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
