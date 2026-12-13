import { redirect } from "next/navigation";

export default async function Page({ params }: { params: Promise<{ id: string; day: string }> }) {
  const { id, day } = await params;
  redirect(`/program/${id}?task=${day}`);
}