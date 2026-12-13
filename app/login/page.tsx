"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [unverified, setUnverified] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setInfo("");
    setUnverified("");
    setLoading(true);

    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: String(f.get("password")),
    });
    setLoading(false);

    if (error) {
      const m = error.message.toLowerCase();
      if (m.includes("not confirmed")) {
        setUnverified(email);
        return setError(
          "Please verify your email address before logging in. Check your inbox and spam folder for the verification link."
        );
      }
      if (m.includes("banned")) return setError("Your account has been suspended. Please contact support.");
      if (m.includes("invalid login")) return setError("Incorrect email or password.");
      return setError(error.message);
    }

    const next = params.get("next");
    router.push(next && next.startsWith("/") ? next : "/dashboard");
    router.refresh();
  }

  async function resend() {
    setError("");
    setInfo("");
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: unverified,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });
    if (error) return setError(error.message);
    setInfo("Verification email sent. Please check your inbox and spam folder.");
  }

  const input = "w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#6db52e]";

  return (
    <main className="mx-auto max-w-md px-5 py-12">
      <Link href="/" className="text-sm text-gray-500">← Home</Link>
      <h1 className="mt-3 text-3xl font-extrabold">Login</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <input name="email" type="email" required placeholder="Email" className={input} />
        <input name="password" type="password" required placeholder="Password" className={input} />
        <div className="text-right">
          <Link href="/forgot-password" className="text-sm font-semibold text-[#2f6b0f]">
            Forgot password?
          </Link>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {info && <p className="text-sm text-[#2f6b0f]">{info}</p>}
        {unverified && (
          <button type="button" onClick={resend} className="text-sm font-semibold text-[#2f6b0f] underline">
            Resend verification email
          </button>
        )}
        <button disabled={loading} className="w-full rounded-full bg-[#7ed03b] py-3 font-bold disabled:opacity-60">
          {loading ? "Please wait..." : "Login"}
        </button>
      </form>
      <p className="mt-4 text-sm">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-[#3d6b12]">Register</Link>
      </p>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}