import StaffShell from "@/components/StaffShell";
import { requireStaffPage } from "@/lib/staff";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mentor", robots: { index: false, follow: false } };

export default async function MentorLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireStaffPage(["admin", "mentor"], "/mentor");
  return (
    <StaffShell role={profile.role} name={profile.full_name ?? "Mentor"}>
      {children}
    </StaffShell>
  );
}