"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <div className="text-5xl">⚠️</div>
      <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Something went wrong</h1>
      <p className="mt-3 text-gray-600">
        An unexpected error occurred. Please try again. If the problem continues, contact us at
        skgrowthtechsolutions@gmail.com.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <button onClick={() => reset()} className="rounded-full bg-[#7ed03b] px-7 py-3 font-bold">
          Try again
        </button>
        <Link href="/" className="rounded-full border border-gray-300 px-7 py-3 font-bold">
          Go to home page
        </Link>
      </div>
    </main>
  );
}