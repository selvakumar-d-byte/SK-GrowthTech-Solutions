"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { btn, ui } from "@/lib/admin-ui";

export default function PasswordForm({
  redirectTo,
  submitLabel = "Update password",
  variant = "public",
}: {
  redirectTo?: string;
  submitLabel?: string;
  variant?: "public" | "staff";
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);
  const staff = variant === "staff";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setOk(false);
    const form = e.currentTarget;
    const f = new FormData(form);
    const password = String(f.get("password"));

    if (password.length < 8) return setError("Password must be at least 8 characters long.");
    if (password !== String(f.get("confirm"))) return setError("The two passwords do not match.");

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      return setError(
        error.message.toLowerCase().includes("different")
          ? "Your new password must be different from your current password."
          : error.message
      );
    }
    form.reset();
    setOk(true);
    if (redirectTo) {
      router.push(redirectTo);
      router.refresh();
    }
  }

  const input = staff
    ? ui.input
    : "w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#6db52e]";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input name="password" type="password" required placeholder="New password (minimum 8 characters)" className={input} />
      <input name="confirm" type="password" required placeholder="Confirm new password" className={input} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      {ok && !redirectTo && <p className="text-sm font-semibold text-[#2F6B0F]">Password updated.</p>}
      <button
        disabled={loading}
        className={
          staff
            ? btn("primary", "h-10 px-5")
            : "w-full rounded-full bg-[#7ed03b] py-3 font-bold disabled:opacity-60 sm:w-auto sm:px-8"
        }
      >
        {loading ? "Please wait..." : submitLabel}
      </button>
    </form>
  );
}