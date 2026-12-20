import Link from "next/link";
import Reveal from "@/components/Reveal";
import { SITE } from "@/lib/site";

const wrap = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

const ICONS: Record<string, string> = {
  fee: "M6 4h12M6 9h12M6 14h3.5a4.5 4.5 0 0 0 0-10M9 14l7 7",
  refund: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4",
  review: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
  retry: "M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4",
  certificate: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14l-1.5 7 5-3 5 3-1.5-7",
};

export default function PromiseSection() {
  const promises = [
    { icon: "fee", title: "One simple fee", text: `₹${SITE.fee} for the complete 7-day internship. There are no other charges.` },
    {
      icon: "refund",
      title: "Refund protection",
      text: `Full refund if your application is not approved, or if you ask before your first task is unlocked. Processed within ${SITE.refundDays} working days.`,
    },
    { icon: "review", title: "Mentor feedback", text: "Every task is reviewed by a mentor, who gives you a score and written feedback." },
    { icon: "retry", title: "A chance to improve", text: "If your work needs changes, you can resubmit it before the deadline." },
    { icon: "certificate", title: "Completion certificate", text: "You receive your certificate once all 7 tasks are completed and approved." },
  ];

  return (
    <section className="relative overflow-hidden py-16 sm:py-24 lg:py-28" style={{ background: "#0d0d0d", color: "#ffffff" }}>
      {/* Background decoration */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 35%, transparent 80%)",
          maskImage: "radial-gradient(ellipse at center, black 35%, transparent 80%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-10 h-96 w-96 animate-pulse rounded-full blur-3xl motion-reduce:animate-none"
        style={{ background: "rgba(126,208,59,0.15)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 animate-spin rounded-full motion-reduce:animate-none"
        style={{ border: "1px dashed rgba(126,208,59,0.35)", animationDuration: "50s" }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px"
        style={{ background: "linear-gradient(90deg, transparent, rgba(126,208,59,0.8), transparent)" }}
      />

      <div className={`${wrap} relative grid items-start gap-12 lg:grid-cols-2 lg:gap-16`}>
        {/* Left */}
        <div className="lg:sticky lg:top-28">
          <Reveal>
            <span
              className="inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold"
              style={{ color: "#7ed03b", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}
            >
              <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full" style={{ background: "#7ed03b" }} />
              Our promise
            </span>
          </Reveal>
          <Reveal delay={100}>
            <h2 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-4xl xl:text-5xl">
              <span style={{ color: "#8a8f98" }}>Before you pay anything,</span>
              <br />
              <span style={{ color: "#ffffff" }}>
                here is our <span style={{ color: "#7ed03b" }}>promise.</span>
              </span>
            </h2>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-6 max-w-md text-base leading-relaxed sm:text-lg" style={{ color: "#a1a6af" }}>
              We keep the process simple and fair, so you know exactly what to expect from the first day to the last.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="/register"
                className="group rounded-full px-7 py-3.5 text-center text-base font-bold transition duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-95"
                style={{ background: "#7ed03b", color: "#111111" }}
              >
                Start your internship
                <span className="ml-2 inline-block transition-transform duration-300 group-hover:translate-x-1.5">→</span>
              </Link>
              <Link
                href="/refund"
                className="group text-center text-base font-semibold transition hover:opacity-80"
                style={{ color: "#d1d5db" }}
              >
                Read our refund policy
                <span className="ml-2 inline-block transition-transform duration-300 group-hover:translate-x-1.5">→</span>
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Right */}
        <div
          className="relative rounded-3xl p-3 sm:p-4"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.12)",
            boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
          }}
        >
          <ul className="relative">
            {promises.map((p, idx) => (
              <li key={p.title}>
                <Reveal delay={idx * 100}>
                  <div className="group flex gap-4 rounded-2xl p-4 transition duration-300 hover:bg-white/10 sm:gap-5 sm:p-5">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition duration-300 group-hover:scale-110 group-hover:-rotate-6 sm:h-12 sm:w-12"
                      style={{ background: "#7ed03b", color: "#111111" }}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5 sm:h-6 sm:w-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <path d={ICONS[p.icon]} />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold" style={{ color: "#ffffff" }}>
                        {p.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed sm:text-base" style={{ color: "#a1a6af" }}>
                        {p.text}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}