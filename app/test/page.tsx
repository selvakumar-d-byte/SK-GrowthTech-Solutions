import { createClient } from "@/lib/supabase/server";

export default async function TestPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("internships").select("title, fee");
  if (error) return <pre>Error: {error.message}</pre>;
  return (
    <ul style={{ padding: 24 }}>
      {data.map((i) => (
        <li key={i.title}>{i.title}: ₹{i.fee}</li>
      ))}
    </ul>
  );
}