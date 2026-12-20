import Link from "next/link";
import FooterFX from "@/components/FooterFX";
import LocalTime from "@/components/LocalTime";
import { SITE } from "@/lib/site";

const wrap = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

// Add your real profile links here. An icon appears only when its link is filled in.
const SOCIAL = {
  linkedin: "",
  instagram: "",
  github: "",
};

const columns: { title: string; links: [string, string][] }[] = [
  {
    title: "Explore",
    links: [
      ["Home", "/"],
      ["About", "/#about"],
      ["FAQ", "/#faq"],
      ["Contact", "/#contact"],
    ],
  },
  {
    title: "Programs",
    links: [
      ["Digital Marketing", "/#internships"],
      ["Web Development", "/#internships"],
      ["Power BI", "/#internships"],
    ],
  },
  {
    title: "Student",
    links: [
      ["Login", "/login"],
      ["Register", "/register"],
      ["Dashboard", "/dashboard"],
    ],
  },
];

const linkClass = "inline-block text-sm transition duration-200 hover:translate-x-1 hover:text-white";
const heading = "text-xs font-semibold uppercase tracking-widest";
const iconBtn =
  "flex h-9 w-9 items-center justify-center rounded-full transition duration-200 hover:-translate-y-0.5 hover:text-white";

function SocialIcon({ name }: { name: "linkedin" | "instagram" | "github" }) {
  if (name === "linkedin")
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.9-2 3.9-2 4.1 0 4.7 2.7 4.7 6.1V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z" />
      </svg>
    );
  if (name === "instagram")
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
    </svg>
  );
}

export default function Footer() {
  const socials = (Object.keys(SOCIAL) as (keyof typeof SOCIAL)[]).filter((k) => SOCIAL[k]);

  return (
    <footer
      className="relative overflow-hidden"
      style={{ background: "linear-gradient(180deg, #0d0d0d 0%, #0d0d0d 55%, #10201a 100%)", color: "#a1a6af" }}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px"
        style={{ background: "linear-gradient(90deg, transparent, rgba(126,208,59,0.8), transparent)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full blur-3xl"
        style={{ background: "rgba(23,59,46,0.55)" }}
      />

      <FooterFX />

      <div className={`${wrap} relative pt-8 sm:pt-10`}>
        {/* Top row: social + status */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 pb-8"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div className="flex items-center gap-2">
            {socials.map((k) => (
              <a
                key={k}
                href={SOCIAL[k]}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={k}
                className={iconBtn}
                style={{ border: "1px solid rgba(255,255,255,0.15)" }}
              >
                <SocialIcon name={k} />
              </a>
            ))}
          </div>
          <div className="flex items-center text-sm">
            <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full" style={{ background: "#7ed03b" }} />
            Guided internships with mentor feedback
          </div>
        </div>

        {/* Four columns */}
        <div className="grid grid-cols-2 gap-10 py-10 sm:grid-cols-4 sm:py-12">
          {columns.map((c) => (
            <div key={c.title}>
              <div className={heading} style={{ color: "#6b7280" }}>
                {c.title}
              </div>
              <ul className="mt-4 space-y-3">
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className={linkClass}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <div className={heading} style={{ color: "#6b7280" }}>
              Connect
            </div>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a href={`mailto:${SITE.email}`} className="break-all transition hover:text-white">
                  {SITE.email}
                </a>
              </li>
              <li>
                <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="transition hover:text-white">
                  {SITE.phone}
                </a>
              </li>
              <li style={{ color: "#6b7280" }}>{SITE.jurisdiction}</li>
            </ul>
          </div>
        </div>

        {/* Space for the dot-matrix brand text (drawn by FooterFX) */}
        <div className="pb-6" aria-hidden>
          <div data-dot-box style={{ height: "min(9.4vw, 107px)" }} />
        </div>

        {/* Bottom bar */}
        <div
          className="relative grid gap-3 py-6 text-sm sm:grid-cols-3 sm:items-center"
          style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}
        >
          <span>
            © {new Date().getFullYear()} {SITE.name}
          </span>
          <span className="sm:text-center" style={{ color: "#6b7280" }}>
            <LocalTime />
          </span>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:justify-end">
            <Link href="/privacy" className="transition hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-white">
              Terms
            </Link>
            <Link href="/refund" className="transition hover:text-white">
              Refund
            </Link>
            <Link
              href="#"
              className="rounded-full px-4 py-2 font-semibold transition hover:text-white"
              style={{ color: "#7ed03b", border: "1px solid rgba(126,208,59,0.4)" }}
            >
              Back to top ↑
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}