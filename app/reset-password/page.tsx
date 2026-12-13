import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import PasswordForm from "@/components/PasswordForm";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Set a new password", robots: { index: false, follow: false } };

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect(
      `/forgot-password?error=${encodeURIComponent("This link is invalid or has expired. Please request a new one.")}`
    );
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-md px-5 py-12">
        <h1 className="text-3xl font-extrabold">Set a new password</h1>
        <p className="mt-2 text-gray-600">Choose a new password for {user.email}.</p>
        <div className="mt-6">
          <PasswordForm redirectTo="/dashboard" submitLabel="Set new password" />
        </div>
      </main>
    </>
  );
}