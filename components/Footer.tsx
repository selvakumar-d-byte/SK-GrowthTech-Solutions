import Link from "next/link";
import { SITE } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="bg-[#111] py-8 text-sm text-gray-300">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-12">
        <span>© 2026 {SITE.name}. All rights reserved.</span>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/privacy" className="transition hover:text-white">Privacy Policy</Link>
          <Link href="/terms" className="transition hover:text-white">Terms of Use</Link>
          <Link href="/refund" className="transition hover:text-white">Refund Policy</Link>
          <Link href="#" className="font-semibold text-[#7ed03b] transition hover:text-white">Back to Top ↑</Link>
        </nav>
      </div>
    </footer>
  );
}