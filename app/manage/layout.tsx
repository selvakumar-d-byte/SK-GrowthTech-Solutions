import StaffShell from "@/components/StaffShell";
import { requireStaffPage } from "@/lib/staff";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Manage student", robots: { index: false, follow: false } };

export default async function ManageLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireStaffPage(["admin", "mentor"], "/admin");
  return (
    <StaffShell role={profile.role} name={profile.full_name ?? "Staff"}>
      {children}
    </StaffShell>
  );
}