import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import Tilt from "@/components/Tilt";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Splash from "@/components/Splash";
import PromiseSection from "@/components/PromiseSection";
import { createClient } from "@/lib/supabase/server";

const wrap = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";
const btn = "group transition duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-95";
const arrow = "ml-2 inline-block transition-transform duration-300 group-hover:translate-x-1.5";

const faqs = [
  {
    q: "Who can apply for these internships?",
    a: "Any student currently enrolled in a college or university can apply. Select the internship that matches your interest and submit your application.",
  },
  {
    q: "How long is each internship?",
    a: "Every internship is a 7-day guided program with one task for each day.",
  },
  {
    q: "What is the program fee?",
    a: "The program fee is ₹700 for each internship.",
  },
  {
    q: "How are daily tasks unlocked?",
    a: "Your mentor unlocks each day’s task for you individually. Once a task is unlocked, you can open it and submit your work before the deadline.",
  },
  {
    q: "Will I receive feedback on my work?",
    a: "Yes. Every submission is reviewed by a mentor, who approves it or sends it back with written feedback.",
  },
  {
    q: "When do I receive my certificate?",
    a: "You receive a completion certificate after all 7 days of tasks are completed and approved.",
  },
];

export default async function Home() {
  const supabase = await createClient();
  const { data: internships } = await supabase
    .from("internships")
    .select("id, title, slug, description, fee, duration_days")
    .eq("active", true)
    .order("title");

  return (
    <>
      <Splash />
      <Navbar />
      <main>
        {/* Hero */}
        <section className="bg-gradient-to-b from-[#f1fbe6] to-white">
          <div className={`${wrap} grid items-center gap-10 pb-12 pt-6 sm:pb-14 sm:pt-8 lg:grid-cols-2 lg:pb-16 lg:pt-10`}>
            <div>
              <span className="hero-in hero-d1 inline-block rounded-full bg-[#e6f6d3] px-4 py-2 text-sm font-semibold text-[#3d6b12]">
                Career-Focused Internship Programs
              </span>
              <h1 className="hero-in hero-d2 mt-6 text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
                Build Your Future with{" "}
                <span className="text-[#6db52e]">SK GrowthTech Solutions</span>
              </h1>
              <p className="hero-in hero-d3 mt-6 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
                We help students move beyond theory and step into practical learning, guided
                internships, real project exposure, skill-building sessions, and career-focused support.
              </p>
              <div className="hero-in hero-d4 mt-8 flex flex-col gap-4 sm:flex-row">
                <Link href="#internships" className={`${btn} rounded-full bg-[#7ed03b] px-7 py-3.5 text-center text-base font-bold shadow-lg shadow-[#7ed03b]/30`}>
                  Explore Internships<span className={arrow}>→</span>
                </Link>
                <Link href="/register" className={`${btn} rounded-full bg-[#111] px-7 py-3.5 text-center text-base font-bold text-white`}>
                  Apply Now<span className={arrow}>→</span>
                </Link>
              </div>
              <div className="hero-in hero-d5 mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold text-gray-700 sm:text-base">
                <span>✓ 7-day guided programs</span>
                <span>✓ Mentor reviews</span>
                <span>✓ Completion certificate</span>
              </div>
            </div>

            <div className="hero-img relative">
              <div className="group relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-xl">
                <Image
                  src="/hero.jpg"
                  alt="Students studying together"
                  fill
                  priority
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <div className="float-a absolute left-3 top-4 flex items-center rounded-2xl bg-white px-4 py-3 text-sm font-semibold shadow-xl ring-1 ring-black/5 sm:-left-5">
                <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#7ed03b]" />
                Mentor feedback on every task
              </div>
              <div className="float-b absolute bottom-4 right-3 flex items-center rounded-2xl bg-[#111] px-4 py-3 text-sm font-semibold text-white shadow-xl sm:-right-5">
                <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#7ed03b]" />
                Certificate on completion
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className={`${wrap} py-10 sm:py-14`}>
          <div className="grid grid-cols-3 gap-4 rounded-3xl bg-[#111] px-4 py-8 text-center text-white sm:px-10 sm:py-10">
            {[
              { n: 3, prefix: "", label: "Internship programs" },
              { n: 7, prefix: "", label: "Days of guided tasks" },
              { n: 700, prefix: "₹", label: "Program fee" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-3xl font-extrabold text-[#7ed03b] sm:text-5xl">
                  <CountUp to={s.n} prefix={s.prefix} />
                </div>
                <div className="mt-1 text-xs text-gray-300 sm:text-base">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* About */}
        <section id="about" className={`${wrap} scroll-mt-24 py-14 sm:py-20 lg:py-28`}>
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
            <Reveal className="order-last lg:order-first">
              <div className="group relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-lg">
                <Image
                  src="/about.jpg"
                  alt="Team collaborating on laptops"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
            </Reveal>
            <div>
              <Reveal delay={100}>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">About SK GrowthTech Solutions</h2>
                <p className="mt-5 text-base leading-relaxed text-gray-600 sm:text-lg">
                  SK GrowthTech Solutions is focused on helping students gain the right industry
                  exposure through quality internship opportunities. Our programs are designed to
                  improve practical skills, confidence, and career readiness in a professional
                  learning environment.
                </p>
              </Reveal>
              <ul className="mt-6 space-y-3 text-base font-medium sm:text-lg">
                {[
                  "Practical internship programs with real learning value",
                  "Mentorship and guidance throughout the learning process",
                  "Skill development aligned with industry needs",
                  "Support for students to build confidence and experience",
                ].map((t, idx) => (
                  <li key={t}>
                    <Reveal delay={200 + idx * 100} className="flex gap-3">
                      <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6f6d3] text-sm text-[#3d6b12]">✓</span>
                      {t}
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Internships */}
        <section id="internships" className="scroll-mt-24 bg-gray-50 py-14 sm:py-20 lg:py-28">
          <div className={wrap}>
            <Reveal>
              <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Our Internship Programs</h2>
              <p className="mx-auto mt-4 max-w-2xl text-center text-base text-gray-600 sm:text-lg">
                Choose the internship program that matches your interest and start building your professional journey.
              </p>
            </Reveal>
            <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {internships?.map((i, idx) => (
                <Reveal key={i.id} delay={idx * 120} className="h-full">
                  <Tilt className="flex h-full flex-col rounded-3xl border-t-4 border-[#7ed03b] bg-white p-8 shadow-md">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#111] text-xl font-extrabold text-[#7ed03b]">
                      {i.title.split(" ").slice(0, 2).map((w: string) => w[0]).join("")}
                    </div>
                    <h3 className="mt-5 text-xl font-extrabold leading-snug">{i.title}</h3>
                    <p className="mt-3 flex-1 text-base leading-relaxed text-gray-600">{i.description}</p>
                    <div className="mt-5 flex gap-3 text-sm font-semibold">
                      <span className="rounded-full bg-gray-100 px-4 py-2">{i.duration_days} days</span>
                      <span className="rounded-full bg-gray-100 px-4 py-2">₹{i.fee}</span>
                    </div>
                    <Link
                      href={`/apply/${i.slug}`}
                      className={`${btn} mt-6 rounded-full bg-[#7ed03b] px-6 py-3 text-center text-base font-bold`}
                    >
                      Apply Now<span className={arrow}>→</span>
                    </Link>
                  </Tilt>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className={`${wrap} py-14 sm:py-20 lg:py-28`}>
          <Reveal>
            <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">How It Works</h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-base text-gray-600 sm:text-lg">
              A simple path from registration to your completion certificate.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-5">
            {[
              ["Register", "Create your student account and verify your email."],
              ["Apply and pay", "Choose an internship, submit your application and pay the program fee by UPI."],
              ["Get Approved", "Our team verifies your payment and approves your application."],
              ["Complete Tasks", "Submit daily tasks and receive mentor feedback."],
              ["Get Certified", "Receive your certificate after completing all 7 days."],
            ].map(([t, d], idx) => (
              <Reveal key={t} delay={idx * 140} className="h-full">
                <Tilt className="h-full rounded-3xl border border-gray-100 bg-white p-6 shadow-md" max={8}>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#111] text-lg font-extrabold text-[#7ed03b]">
                    {idx + 1}
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">{d}</p>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Promises */}
        <PromiseSection />

        {/* Why choose us */}
        <section className="bg-gray-50 py-14 sm:py-20 lg:py-28">
          <div className={wrap}>
            <Reveal>
              <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Why Choose Us</h2>
              <p className="mx-auto mt-4 max-w-2xl text-center text-base text-gray-600 sm:text-lg">
                We aim to provide a learning experience that is simple, practical, and useful for student growth.
              </p>
            </Reveal>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {[
                ["Focused Programs", "Only relevant internship tracks that help students build meaningful skills."],
                ["Practical Exposure", "Learn through examples, activities, and real work-style tasks."],
                ["Student Friendly", "Programs designed in a simple and easy-to-understand way for learners."],
              ].map(([t, d], idx) => (
                <Reveal key={t} delay={idx * 120} className="h-full">
                  <Tilt className="h-full rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-md">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e6f6d3] text-2xl font-extrabold text-[#6db52e]">
                      {idx + 1}
                    </div>
                    <h3 className="mt-5 text-xl font-bold">{t}</h3>
                    <p className="mt-2 text-base leading-relaxed text-gray-600">{d}</p>
                  </Tilt>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className={`${wrap} scroll-mt-24 py-14 sm:py-20 lg:py-28`}>
          <Reveal>
            <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Frequently Asked Questions</h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-base text-gray-600 sm:text-lg">
              Quick answers to common questions about our internship programs.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <Faq items={faqs} />
          </Reveal>
        </section>

        {/* CTA */}
        <section className={`${wrap} pb-14 sm:pb-20 lg:pb-28`}>
          <Reveal>
            <div className="rounded-[2rem] bg-[#111] px-6 py-14 text-center text-white sm:px-12 sm:py-20">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Start Your Internship Journey Today</h2>
              <p className="mx-auto mt-4 max-w-2xl text-base text-gray-300 sm:text-lg">
                Explore our internship opportunities and take your next step toward practical learning, stronger skills, and career development.
              </p>
              <Link href="/register" className={`${btn} mt-8 inline-block rounded-full bg-[#7ed03b] px-7 py-3.5 text-base font-bold text-[#111]`}>
                Go to Application Page<span className={arrow}>→</span>
              </Link>
            </div>
          </Reveal>
        </section>

        {/* Contact */}
        <section id="contact" className={`${wrap} scroll-mt-24 pb-14 sm:pb-20 lg:pb-28`}>
          <Reveal>
            <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Contact Us</h2>
            <p className="mt-4 text-center text-base text-gray-600 sm:text-lg">Reach out to us for internship-related queries and student support.</p>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:mx-auto lg:max-w-3xl">
            <Reveal className="h-full">
              <div className="h-full rounded-3xl border border-gray-100 p-8 text-center shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <div className="text-lg font-bold">Email</div>
                <div className="mt-1 break-all text-gray-600">skgrowthtechsolutions@gmail.com</div>
              </div>
            </Reveal>
            <Reveal delay={120} className="h-full">
              <div className="h-full rounded-3xl border border-gray-100 p-8 text-center shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <div className="text-lg font-bold">Phone</div>
                <div className="mt-1 text-gray-600">+91 9092230731</div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}