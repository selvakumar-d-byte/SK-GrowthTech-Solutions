import Link from "next/link";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <header className="border-b border-gray-200">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center px-6 sm:px-10 lg:px-12">
          <Link href="/" className="text-xl font-extrabold tracking-tight sm:text-2xl">
            SK <span className="text-[#6db52e]">GrowthTech</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <div className="text-7xl font-extrabold text-[#6db52e]">404</div>
        <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Page not found</h1>
        <p className="mt-3 text-gray-600">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="rounded-full bg-[#7ed03b] px-7 py-3 font-bold">Go to home page</Link>
          <Link href="/#internships" className="rounded-full border border-gray-300 px-7 py-3 font-bold">
            View internships
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}