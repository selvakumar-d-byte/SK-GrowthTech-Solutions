"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotForm({ initialError = "" }: { initialError?: string }) {
  const [error, setError] = useState(initialError);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/auth/callback?next=/reset-password`,
    });
    setLoading(false);
    if (error) {
      const m = error.message.toLowerCase();
      return setError(
        m.includes("rate limit") || m.includes("too many")
          ? "Too many attempts. Please try again in a few minutes."
          : "We could not send the email right now. Please try again later."
      );
    }
    setSent(true);
  }

  if (sent)
    return (
      <div className="mt-6 rounded-2xl border border-gray-200 p-6">
        <h2 className="text-lg font-bold">Check your email</h2>
        <p className="mt-2 text-gray-600">
          If an account exists for that email address, we have sent a link to reset your password. Please also check your
          spam folder.
        </p>
        <Link href="/login" className="mt-5 inline-block rounded-full bg-[#7ed03b] px-6 py-3 font-bold">
          Back to login
        </Link>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <input
        name="email"
        type="email"
        required
        placeholder="Your registered email"
        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#6db52e]"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={loading} className="w-full rounded-full bg-[#7ed03b] py-3 font-bold disabled:opacity-60">
        {loading ? "Please wait..." : "Send reset link"}
      </button>
    </form>
  );
}