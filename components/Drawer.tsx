"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Drawer({
  closeHref,
  children,
}: {
  closeHref: string;
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push(closeHref, { scroll: false });
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [closeHref, router]);

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true">
      <div
        className="drawer-backdrop absolute inset-0 bg-black/50"
        onClick={() => router.push(closeHref, { scroll: false })}
      />
      <aside className="drawer-panel absolute right-0 top-0 flex h-full w-full flex-col bg-white shadow-2xl md:w-[min(720px,55vw)]">
        {children}
      </aside>
    </div>
  );
}