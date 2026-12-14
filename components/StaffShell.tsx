"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions";
import { Avatar } from "@/components/ui";

type Role = "admin" | "mentor";
type IconName = "apps" | "users" | "book" | "cap" | "tasks" | "bell" | "calendar" | "wallet" | "logout" | "site";

function Icon({ name }: { name: IconName }) {
    const common = {
        viewBox: "0 0 24 24",
        className: "h-5 w-5 shrink-0",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round" as const,
        strokeLinejoin: "round" as const,
        "aria-hidden": true,
    };
    if (name === "apps")
        return (
            <svg {...common}>
                <path d="M7 3h7l5 5v13H7V3z" />
                <path d="M14 3v5h5M10 13h6M10 17h6" />
            </svg>
        );
    if (name === "users")
        return (
            <svg {...common}>
                <circle cx="9" cy="8" r="3.5" />
                <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
                <path d="M16 5.2a3.5 3.5 0 010 6.6M18 14.3c2 .8 3.5 2.7 3.5 5.7" />
            </svg>
        );
    if (name === "book")
        return (
            <svg {...common}>
                <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z" />
                <path d="M4 19a2 2 0 012-2h13" />
            </svg>
        );
    if (name === "cap")
        return (
            <svg {...common}>
                <path d="M2 9l10-5 10 5-10 5L2 9z" />
                <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
            </svg>
        );

    if (name === "tasks")
        return (
            <svg {...common}>
                <path d="M9 6h11M9 12h11M9 18h11" />
                <path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" />
            </svg>
        );
    if (name === "bell")
        return (
            <svg {...common}>
                <path d="M6 9a6 6 0 1112 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
                <path d="M10 20a2 2 0 004 0" />
            </svg>
        );

    if (name === "calendar")
        return (
            <svg {...common}>
                <rect x="3.5" y="5" width="17" height="15" rx="2" />
                <path d="M3.5 10h17M8 3v4M16 3v4" />
            </svg>
        );
    if (name === "wallet")
        return (
            <svg {...common}>
                <path d="M3 7a2 2 0 012-2h13v4" />
                <path d="M3 7v11a2 2 0 002 2h15V9H5a2 2 0 01-2-2z" />
                <circle cx="16.5" cy="14.5" r="1" />
            </svg>
        );
    if (name === "logout")
        return (
            <svg {...common}>
                <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />
            </svg>
        );
    return (
        <svg {...common}>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
        </svg>
    );
}

const items: Record<
    Role,
    { href: string; label: string; icon: IconName; active: (p: string) => boolean }[]
> = {
    admin: [
        {
            href: "/admin",
            label: "Applications",
            icon: "apps",
            active: (p) => p === "/admin" || p.startsWith("/manage"),
        },
            { href: "/admin/payments", label: "Payments", icon: "wallet", active: (p) => p.startsWith("/admin/payments") },
        { href: "/admin/internships", label: "Internships", icon: "book", active: (p) => p.startsWith("/admin/internships") },
        { href: "/admin/students", label: "Students", icon: "cap", active: (p) => p.startsWith("/admin/students") },
        { href: "/admin/mentors", label: "Mentors", icon: "users", active: (p) => p.startsWith("/admin/mentors") },
        { href: "/admin/tasks", label: "Tasks", icon: "tasks", active: (p) => p.startsWith("/admin/tasks") },
        { href: "/admin/announcements", label: "Announcements", icon: "bell", active: (p) => p.startsWith("/admin/announcements") },
        { href: "/admin/batches", label: "Batches", icon: "calendar", active: (p) => p.startsWith("/admin/batches") },
    ],
    mentor: [
        {
            href: "/mentor",
            label: "My students",
            icon: "users",
            active: (p) => p.startsWith("/mentor") || p.startsWith("/manage"),
        },
    ],
};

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
    const nav = items[role];

    return (
        <div className="min-h-screen bg-gray-50 lg:pl-64">
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-gray-200 bg-white lg:flex">
                <div className="px-6 py-6">
                    <Link href="/" className="text-xl font-extrabold tracking-tight">
                        SK <span className="text-[#6db52e]">GrowthTech</span>
                    </Link>
                    <div className="mt-1 text-xs font-semibold uppercase tracking-widest text-gray-400">
                        {role === "admin" ? "Admin panel" : "Mentor panel"}
                    </div>
                </div>

                <nav className="flex-1 space-y-1 px-3">
                    {nav.map((n) => {
                        const on = n.active(pathname);
                        return (
                            <Link
                                key={n.href}
                                href={n.href}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${on ? "bg-[#111] text-white" : "text-gray-600 hover:bg-gray-100"
                                    }`}
                            >
                                <Icon name={n.icon} />
                                {n.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <Avatar name={name} size="sm" />
                        <div className="min-w-0">
                            <div className="truncate text-sm font-semibold">{name}</div>
                            <div className="text-xs capitalize text-gray-500">{role}</div>
                        </div>
                    </div>
                    <div className="mt-3 space-y-1">
                        <Link
                            href="/"
                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
                        >
                            <Icon name="site" /> View website
                        </Link>
                        <form action={signOut}>
                            <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100">
                                <Icon name="logout" /> Logout
                            </button>
                        </form>
                        <Link
                            href="/profile"
                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
                        >
                            <Icon name="users" /> My profile
                        </Link>
                    </div>
                </div>
            </aside>

            <header className="sticky top-0 z-40 border-b border-gray-200 bg-white lg:hidden">
                <div className="flex h-14 items-center justify-between px-4">
                    <Link href="/" className="text-lg font-extrabold tracking-tight">
                        SK <span className="text-[#6db52e]">GrowthTech</span>
                    </Link>
                    <form action={signOut}>
                        <button className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold">Logout</button>
                    </form>
                </div>
                <nav className="flex gap-2 overflow-x-auto px-4 pb-3">
                    {nav.map((n) => {
                        const on = n.active(pathname);
                        return (
                            <Link
                                key={n.href}
                                href={n.href}
                                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold ${on ? "bg-[#111] text-white" : "bg-gray-100 text-gray-700"
                                    }`}
                            >
                                {n.label}
                            </Link>
                        );
                    })}
                </nav>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">{children}</main>
        </div>
    );
}