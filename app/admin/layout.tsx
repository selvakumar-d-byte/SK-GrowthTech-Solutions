import StaffShell from "@/components/StaffShell";
import { requireStaffPage } from "@/lib/staff";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireStaffPage(["admin"], "/admin");
  return (
    <StaffShell role="admin" name={profile.full_name ?? "Admin"}>
      {children}
    </StaffShell>
  );
}