"use client";

import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";

const hiddenOn = ["/admin", "/mentor", "/manage", "/program"];

export default function WhatsAppButton() {
  const pathname = usePathname();
  if (hiddenOn.some((p) => pathname.startsWith(p))) return null;

  const href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
    "Hi, I would like to know more about your internship programs."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-110 sm:bottom-6 sm:right-6"
    >
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M21 11.5a8.5 8.5 0 01-12.6 7.4L3 20l1.2-5.1A8.5 8.5 0 1121 11.5z" />
      </svg>
    </a>
  );
}