import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import ClientReportPortal from "./ClientReportPortal";

export default async function ReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: job } = await supabase
    .from("jobs")
    .select("*, locations(id, name, address), cleaners(name)")
    .eq("report_token", token)
    .single();

  if (!job) notFound();

  const { data: zones } = await supabase
    .from("zones")
    .select("*")
    .eq("location_id", job.locations.id)
    .order("sort_order");

  const { data: completions } = await supabase
    .from("zone_completions")
    .select("*")
    .eq("job_id", job.id);

  return (
    <ClientReportPortal
      job={job}
      zones={zones ?? []}
      completions={completions ?? []}
      token={token}
    />
  );
}
