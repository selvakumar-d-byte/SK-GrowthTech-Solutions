import Link from "next/link";

const wrap = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";
const btn = "group transition duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-95";
const arrow = "ml-2 inline-block transition-transform duration-300 group-hover:translate-x-1.5";

const chips = ["7 guided tasks", "Mentor review on every task", "Certificate on completion", "₹700 per program"];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#f1fbe6] via-white to-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(#d4dccd_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />

      <div className={`${wrap} relative pb-14 pt-12 text-center sm:pb-20 sm:pt-16 lg:pt-20`}>
        <span className="hero-in hero-d1 inline-flex items-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#3d6b12] shadow-sm ring-1 ring-black/5">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#7ed03b]" />
          Guided internships for college students
        </span>

        <h1 className="hero-in hero-d2 mx-auto mt-7 max-w-4xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
          <span className="text-gray-400">Don’t just learn skills.</span>
          <br />
          <span className="text-[#111]">
            Prove them with <span className="text-[#6db52e]">real tasks.</span>
          </span>
        </h1>

        <p className="hero-in hero-d3 mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-lg">
          Seven-day internships in Digital Marketing, Web Development and Power BI. Complete one task each day and get
          written feedback from a mentor.
        </p>

        <div className="hero-in hero-d4 mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/register"
            className={`${btn} rounded-full bg-[#7ed03b] px-8 py-4 text-base font-bold shadow-lg shadow-[#7ed03b]/30`}
          >
            Start your internship<span className={arrow}>→</span>
          </Link>
          <Link href="#internships" className={`${btn} rounded-full bg-[#111] px-8 py-4 text-base font-bold text-white`}>
            Explore programs<span className={arrow}>→</span>
          </Link>
        </div>

        <ul className="hero-in hero-d5 mt-10 flex flex-wrap justify-center gap-3">
          {chips.map((c) => (
            <li
              key={c}
              className="flex items-center rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm ring-1 ring-black/5"
            >
              <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#7ed03b]" />
              {c}
            </li>
          ))}
        </ul>

        {/* 7-day path */}
        <div className="hero-in hero-d5 mx-auto mt-14 max-w-3xl rounded-3xl bg-white p-6 shadow-xl ring-1 ring-black/5 sm:p-8">
          <div className="text-sm font-semibold uppercase tracking-widest text-gray-500">Your 7-day path</div>
          <ol className="mt-6 flex items-center justify-between gap-1 sm:gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <li key={n} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111] text-sm font-bold text-[#7ed03b] sm:h-12 sm:w-12 sm:text-base">
                    {n}
                  </span>
                  <span className="mt-2 text-[10px] font-medium text-gray-500 sm:text-xs">Day {n}</span>
                </div>
                {n < 7 && <span aria-hidden className="mx-1 mb-6 h-0.5 flex-1 rounded-full bg-gray-200 sm:mx-2" />}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold text-gray-700">
            <span>One task a day</span>
            <span>Mentor feedback and score</span>
            <span className="rounded-full bg-[#e6f6d3] px-4 py-1.5 text-[#2f6b0f]">Certificate at the end</span>
          </div>
        </div>
      </div>
    </section>
  );
}