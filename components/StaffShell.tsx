"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "@/app/actions";
import { Avatar } from "@/components/ui";

type Role = "admin" | "mentor";
type IconName =
  | "apps" | "users" | "book" | "cap" | "tasks" | "bell" | "calendar"
  | "wallet" | "unlock" | "logout" | "site" | "menu" | "close";

function Icon({ name }: { name: IconName }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "h-[18px] w-[18px] shrink-0",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "apps":
      return (<svg {...common}><path d="M7 3h7l5 5v13H7V3z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></svg>);
    case "users":
      return (<svg {...common}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" /><path d="M16 5.2a3.5 3.5 0 010 6.6M18 14.3c2 .8 3.5 2.7 3.5 5.7" /></svg>);
    case "book":
      return (<svg {...common}><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z" /><path d="M4 19a2 2 0 012-2h13" /></svg>);
    case "cap":
      return (<svg {...common}><path d="M2 9l10-5 10 5-10 5L2 9z" /><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" /></svg>);
    case "tasks":
      return (<svg {...common}><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" /></svg>);
    case "bell":
      return (<svg {...common}><path d="M6 9a6 6 0 1112 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" /><path d="M10 20a2 2 0 004 0" /></svg>);
    case "calendar":
      return (<svg {...common}><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>);
    case "wallet":
      return (<svg {...common}><path d="M3 7a2 2 0 012-2h13v4" /><path d="M3 7v11a2 2 0 002 2h15V9H5a2 2 0 01-2-2z" /><circle cx="16.5" cy="14.5" r="1" /></svg>);
    case "unlock":
      return (<svg {...common}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 017.5-2" /></svg>);
    case "logout":
      return (<svg {...common}><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" /></svg>);
    case "menu":
      return (<svg {...common}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
    case "close":
      return (<svg {...common}><path d="M6 6l12 12M18 6L6 18" /></svg>);
    default:
      return (<svg {...common}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>);
  }
}

type NavItem = { href: string; label: string; icon: IconName; active: (p: string) => boolean };

const manageActive = (p: string) => p.startsWith("/manage") && !p.startsWith("/manage/bulk");

const bulkItem: NavItem = {
  href: "/manage/bulk",
  label: "Bulk unlock",
  icon: "unlock",
  active: (p) => p.startsWith("/manage/bulk"),
};

const items: Record<Role, NavItem[]> = {
  admin: [
    { href: "/admin", label: "Applications", icon: "apps", active: (p) => p === "/admin" || manageActive(p) },
    { href: "/admin/payments", label: "Payments", icon: "wallet", active: (p) => p.startsWith("/admin/payments") },
    bulkItem,
    { href: "/admin/internships", label: "Internships", icon: "book", active: (p) => p.startsWith("/admin/internships") },
    { href: "/admin/students", label: "Students", icon: "cap", active: (p) => p.startsWith("/admin/students") },
    { href: "/admin/mentors", label: "Mentors", icon: "users", active: (p) => p.startsWith("/admin/mentors") },
    { href: "/admin/batches", label: "Batches", icon: "calendar", active: (p) => p.startsWith("/admin/batches") },
    { href: "/admin/tasks", label: "Tasks", icon: "tasks", active: (p) => p.startsWith("/admin/tasks") },
    { href: "/admin/announcements", label: "Announcements", icon: "bell", active: (p) => p.startsWith("/admin/announcements") },
  ],
  mentor: [
    { href: "/mentor", label: "My students", icon: "users", active: (p) => p.startsWith("/mentor") || manageActive(p) },
    bulkItem,
  ],
};

const row = "flex h-10 w-full items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition";

function SidebarContent({
  role,
  name,
  pathname,
  onNavigate,
}: {
  role: Role;
  name: string;
  pathname: string;
  onNavigate?: () => void;
}) {
  const nav = items[role];
  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex h-[76px] shrink-0 flex-col justify-center border-b border-[#E5E7E4] px-6">
        <Link href="/" onClick={onNavigate} className="text-xl font-extrabold tracking-tight text-[#171717]">
          SK <span className="text-[#6DB52E]">GrowthTech</span>
        </Link>
        <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A3A3A3]">
          {role === "admin" ? "Admin panel" : "Mentor panel"}
        </div>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main">
        {nav.map((n) => {
          const on = n.active(pathname);
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={onNavigate}
              aria-current={on ? "page" : undefined}
              className={`${row} ${on ? "bg-[#111] text-white" : "text-[#525252] hover:bg-[#F3F4F1] hover:text-[#171717]"}`}
            >
              <Icon name={n.icon} />
              {n.label}
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-[#E5E7E4] p-3">
        <div className="flex items-center gap-3 px-2 pb-3 pt-1">
          <Avatar name={name} size="sm" />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-[#171717]">{name}</div>
            <div className="text-xs capitalize text-[#737373]">{role}</div>
          </div>
        </div>
        <div className="space-y-0.5">
          <Link href="/profile" onClick={onNavigate} className={`${row} h-9 text-[#525252] hover:bg-[#F3F4F1]`}>
            <Icon name="users" /> My profile
          </Link>
          <Link href="/" onClick={onNavigate} className={`${row} h-9 text-[#525252] hover:bg-[#F3F4F1]`}>
            <Icon name="site" /> View website
          </Link>
          <form action={signOut}>
            <button className={`${row} h-9 text-[#525252] hover:bg-[#F3F4F1]`}>
              <Icon name="logout" /> Logout
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function StaffShell({
  role,
  name,
  children,
}: {
  role: Role;
  name: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-[#F7F8F6] text-[#171717]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] border-r border-[#E5E7E4] bg-white lg:block">
        <SidebarContent role={role} name={name} pathname={pathname} />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-[#E5E7E4] bg-white/95 px-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7E4] text-[#171717] transition hover:bg-[#F3F4F1]"
        >
          <Icon name="menu" />
        </button>
        <Link href="/" className="text-lg font-extrabold tracking-tight">
          SK <span className="text-[#6DB52E]">GrowthTech</span>
        </Link>
        <div className="ml-auto">
          <Avatar name={name} size="sm" />
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 transition-[visibility] duration-300 lg:hidden ${open ? "visible" : "invisible"}`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-black/45 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute inset-y-0 left-0 w-[280px] max-w-[85vw] bg-white shadow-2xl transition-transform duration-300 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="absolute right-3 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-xl text-[#525252] transition hover:bg-[#F3F4F1]"
          >
            <Icon name="close" />
          </button>
          <SidebarContent role={role} name={name} pathname={pathname} onNavigate={() => setOpen(false)} />
        </div>
      </div>

      <div className="lg:pl-[250px]">
        <main className="mx-auto w-full min-w-0 max-w-[1440px] px-4 py-5 sm:px-5 sm:py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}