"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password"));
    if (password.length < 8) return setError("Password must be at least 8 characters long.");
    if (password !== String(f.get("confirm"))) return setError("The two passwords do not match.");

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: String(f.get("email")),
      password,
      options: {
        emailRedirectTo: `${location.origin}/auth/callback`,
        data: {
          full_name: String(f.get("full_name")),
          phone: String(f.get("phone")),
          college: String(f.get("college")),
          course: String(f.get("course")),
          year: String(f.get("year")),
        },
      },
    });
    setLoading(false);
    if (error) {
      const m = error.message.toLowerCase();
      return setError(
        m.includes("rate limit") || m.includes("too many")
          ? "Too many attempts. Please try again in a few minutes."
          : error.message
      );
    }
    setDone(true);
  }

  const input =
    "w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#6db52e]";

  if (done)
    return (
      <main className="mx-auto max-w-md px-5 py-20 text-center">
        <h1 className="text-2xl font-extrabold">Check your email</h1>
        <p className="mt-2 text-sm text-gray-500">
          Did not receive it? Check your spam folder. If you already have an account with this email, please log in instead.
        </p>
        <p className="mt-3 text-gray-600">
          We have sent a verification link to your email address. Please verify your email, then log in to continue.
        </p>
        <Link href="/login" className="mt-6 inline-block rounded-full bg-[#7ed03b] px-6 py-3 font-bold">
          Go to Login
        </Link>
      </main>
    );

  return (
    <main className="mx-auto max-w-md px-5 py-12">
      <Link href="/" className="text-sm text-gray-500">← Home</Link>
      <h1 className="mt-3 text-3xl font-extrabold">Student Registration</h1>
      <p className="mt-2 text-gray-600">Create your account to apply for internships.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <input name="full_name" required placeholder="Full name" className={input} />
        <input name="email" type="email" required placeholder="Email address" className={input} />
        <input name="phone" required placeholder="Phone number" className={input} />
        <input name="college" required placeholder="College name" className={input} />
        <input name="course" required placeholder="Course (e.g., B.E. Computer Science)" className={input} />
        <select name="year" required className={input} defaultValue="">
          <option value="" disabled>Year of study</option>
          <option>1st year</option>
          <option>2nd year</option>
          <option>3rd year</option>
          <option>4th year</option>
        </select>
        <input name="password" type="password" required placeholder="Password (minimum 8 characters)" className={input} />
        <input name="confirm" type="password" required placeholder="Confirm password" className={input} />
        <label className="flex items-start gap-2 text-sm text-gray-600">
          <input type="checkbox" required className="mt-1" />
          <span>
            I agree to the{" "}
            <Link href="/terms" target="_blank" className="font-semibold text-[#3d6b12] underline">Terms of Use</Link>{" "}
            and{" "}
            <Link href="/privacy" target="_blank" className="font-semibold text-[#3d6b12] underline">Privacy Policy</Link>,
            and I consent to the use of my personal details for internship administration and communication.
          </span>
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={loading} className="w-full rounded-full bg-[#7ed03b] py-3 font-bold disabled:opacity-60">
          {loading ? "Please wait..." : "Register"}
        </button>
      </form>
      <p className="mt-4 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#3d6b12]">Log in</Link>
      </p>
    </main>
  );
}