import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions";
import NavShell from "@/components/NavShell";
import MobileMenu from "@/components/MobileMenu";

const links: [string, string][] = [
  ["About", "/#about"],
  ["Internships", "/#internships"],
  ["FAQ", "/#faq"],
  ["Contact", "/#contact"],
];

export default async function Navbar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let role = "student";
  if (user) {
    const { data: p } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
    role = p?.role ?? "student";
  }
  const dashHref = role === "admin" ? "/admin" : role === "mentor" ? "/mentor" : "/dashboard";
  const dashLabel = role === "admin" ? "Admin Panel" : role === "mentor" ? "Mentor Panel" : "Dashboard";

  return (
    <NavShell>
      <Link href="/" className="text-xl font-extrabold tracking-tight sm:text-2xl">
        SK <span className="text-[#6db52e]">GrowthTech</span>
      </Link>

      <nav className="hidden items-center gap-8 text-base font-semibold md:flex">
        {links.map(([label, href]) => (
          <Link key={label} href={href} className="transition hover:text-[#6db52e]">{label}</Link>
        ))}
        {user ? (
          <>
            <Link href="/profile" className="transition hover:text-[#6db52e]">Profile</Link>
            <Link href={dashHref} className="rounded-full bg-[#7ed03b] px-6 py-2.5 font-bold transition hover:-translate-y-0.5 hover:shadow-lg">
              {dashLabel}
            </Link>
            <form action={signOut}>
              <button className="rounded-full border border-gray-300 px-6 py-2.5 font-bold transition hover:bg-gray-50">Logout</button>
            </form>
          </>
        ) : (
          <>
            <Link href="/login" className="transition hover:text-[#6db52e]">Login</Link>
            <Link href="/register" className="rounded-full bg-[#7ed03b] px-6 py-2.5 font-bold transition hover:-translate-y-0.5 hover:shadow-lg">Register</Link>
          </>
        )}
      </nav>

      <MobileMenu>
        <summary
          aria-label="Menu"
          className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-xl border border-gray-300 text-2xl [&::-webkit-details-marker]:hidden"
        >
          ☰
        </summary>
        <div className="absolute right-0 top-14 flex w-64 flex-col gap-1 rounded-2xl border border-gray-200 bg-white p-3 text-base font-semibold shadow-xl">
          {links.map(([label, href]) => (
            <Link key={label} href={href} className="rounded-xl px-4 py-3 hover:bg-gray-50">{label}</Link>
          ))}
          {user ? (
            <>
              <Link href="/profile" className="rounded-xl px-4 py-3 hover:bg-gray-50">Profile</Link>
              <Link href={dashHref} className="mt-1 rounded-full bg-[#7ed03b] px-4 py-3 text-center font-bold">{dashLabel}</Link>
              <form action={signOut}>
                <button className="mt-1 w-full rounded-full border border-gray-300 px-4 py-3 font-bold">Logout</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-xl px-4 py-3 hover:bg-gray-50">Login</Link>
              <Link href="/register" className="mt-1 rounded-full bg-[#7ed03b] px-4 py-3 text-center font-bold">Register</Link>
            </>
          )}
        </div>
      </MobileMenu>
    </NavShell>
  );
}