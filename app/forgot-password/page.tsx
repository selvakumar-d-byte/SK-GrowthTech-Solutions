import Link from "next/link";
import Navbar from "@/components/Navbar";
import ForgotForm from "@/components/ForgotForm";

export const metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-md px-5 py-12">
        <Link href="/login" className="text-sm text-gray-500">← Back to login</Link>
        <h1 className="mt-3 text-3xl font-extrabold">Forgot password</h1>
        <p className="mt-2 text-gray-600">Enter your registered email and we will send you a link to reset your password.</p>
        <ForgotForm initialError={error ?? ""} />
      </main>
    </>
  );
}