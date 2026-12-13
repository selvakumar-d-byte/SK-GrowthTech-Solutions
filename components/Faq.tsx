"use client";

import { useState } from "react";

export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto mt-12 max-w-3xl space-y-4">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.q} className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold sm:text-lg"
            >
              {it.q}
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e6f6d3] text-xl text-[#3d6b12] transition-transform duration-300 ${
                  isOpen ? "rotate-45" : ""
                }`}
              >
                +
              </span>
            </button>
            <div
              className={`grid transition-all duration-300 ease-out ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-6 pb-5 text-base leading-relaxed text-gray-600">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}