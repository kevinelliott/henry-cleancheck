import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import CleanerPortal from "./CleanerPortal";

export default async function CleanPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: job } = await supabase
    .from("jobs")
    .select("*, locations(id, name, address), cleaners(name)")
    .eq("clean_token", token)
    .single();

  if (!job) notFound();

  // Get zones for this location
  const { data: zones } = await supabase
    .from("zones")
    .select("*")
    .eq("location_id", job.locations.id)
    .order("sort_order");

  // Get existing completions for this job
  const { data: completions } = await supabase
    .from("zone_completions")
    .select("*")
    .eq("job_id", job.id);

  return (
    <CleanerPortal
      job={job}
      zones={zones ?? []}
      completions={completions ?? []}
      token={token}
    />
  );
}
