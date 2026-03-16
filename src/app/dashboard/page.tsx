import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import {
  MapPin,
  Users,
  Briefcase,
  Star,
  CheckCircle,
  Clock,
  AlertTriangle,
  ChevronRight,
  Plus,
} from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: company } = await supabase
    .from("companies")
    .select("*")
    .eq("owner_email", user?.email ?? "")
    .single();

  let locationCount = 0;
  let cleanerCount = 0;
  let jobStats = { total: 0, active: 0, completed: 0, disputed: 0 };
  let recentJobs: { id: string; status: string; scheduled_date: string | null; locations: { name: string } | null; cleaners: { name: string } | null }[] = [];
  let avgRating: number | null = null;

  if (company) {
    const [{ count: lc }, { count: cc }, { data: jobs }] = await Promise.all([
      supabase.from("locations").select("*", { count: "exact", head: true }).eq("company_id", company.id),
      supabase.from("cleaners").select("*", { count: "exact", head: true }).eq("company_id", company.id),
      supabase.from("jobs").select("id,status,scheduled_date,client_rating,locations(name),cleaners(name)").eq("company_id", company.id).order("created_at", { ascending: false }).limit(5),
    ]);
    locationCount = lc ?? 0;
    cleanerCount = cc ?? 0;

    if (jobs) {
      const allJobs = jobs as unknown as Array<{ id: string; status: string; scheduled_date: string | null; client_rating: number | null; locations: { name: string } | null; cleaners: { name: string } | null }>;
      jobStats.total = allJobs.length;
      jobStats.active = allJobs.filter((j) => ["scheduled", "in_progress"].includes(j.status)).length;
      jobStats.completed = allJobs.filter((j) => j.status === "completed" || j.status === "reviewed").length;
      jobStats.disputed = allJobs.filter((j) => j.status === "disputed").length;
      const ratings = allJobs.filter((j) => j.client_rating).map((j) => j.client_rating as number);
      if (ratings.length > 0) avgRating = ratings.reduce((a, b) => a + b, 0) / ratings.length;
      recentJobs = allJobs;
    }
  }

  const statusConfig = {
    scheduled: { label: "Scheduled", color: "bg-blue-100 text-blue-700" },
    in_progress: { label: "In Progress", color: "bg-yellow-100 text-yellow-700" },
    completed: { label: "Completed", color: "bg-emerald-100 text-emerald-700" },
    reviewed: { label: "Reviewed", color: "bg-emerald-100 text-emerald-700" },
    disputed: { label: "Disputed", color: "bg-red-100 text-red-700" },
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          {company ? `${company.name} Dashboard` : "Dashboard"}
        </h1>
        <p className="text-gray-500 mt-1">Welcome back! Here&apos;s what&apos;s happening.</p>
      </div>

      {!company && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-8">
          <h2 className="font-semibold text-emerald-900 mb-2">Set up your company profile</h2>
          <p className="text-emerald-700 text-sm mb-4">To get started, add your first location and assign cleaners.</p>
          <Link href="/dashboard/locations" className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add First Location
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Locations", value: locationCount, icon: MapPin, color: "text-emerald-600", bg: "bg-emerald-50", href: "/dashboard/locations" },
          { label: "Cleaners", value: cleanerCount, icon: Users, color: "text-teal-600", bg: "bg-teal-50", href: "/dashboard/cleaners" },
          { label: "Active Jobs", value: jobStats.active, icon: Briefcase, color: "text-blue-600", bg: "bg-blue-50", href: "/dashboard/jobs" },
          { label: "Avg Rating", value: avgRating ? `${avgRating.toFixed(1)}★` : "—", icon: Star, color: "text-yellow-600", bg: "bg-yellow-50", href: "/dashboard/reports" },
        ].map((stat) => (
          <Link key={stat.label} href={stat.href} className="bg-white rounded-2xl border border-gray-200 p-6 hover:border-emerald-300 hover:shadow-sm transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-emerald-500 transition-colors" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
          </Link>
        ))}
      </div>

      {/* Recent Jobs */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recent Jobs</h2>
          <Link href="/dashboard/jobs" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium inline-flex items-center gap-1">
            View all <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        {recentJobs.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Briefcase className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No jobs yet. Create your first job to get started.</p>
            <Link href="/dashboard/jobs" className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors inline-flex items-center gap-2">
              <Plus className="w-4 h-4" /> Create Job
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recentJobs.map((job) => {
              const cfg = statusConfig[job.status as keyof typeof statusConfig] ?? statusConfig.scheduled;
              const StatusIcon = job.status === "disputed" ? AlertTriangle : job.status === "completed" || job.status === "reviewed" ? CheckCircle : Clock;
              return (
                <div key={job.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <StatusIcon className={`w-4 h-4 shrink-0 ${cfg.color.includes("emerald") ? "text-emerald-500" : cfg.color.includes("red") ? "text-red-500" : cfg.color.includes("yellow") ? "text-yellow-500" : "text-blue-500"}`} />
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{job.locations?.name ?? "Unknown Location"}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {job.cleaners?.name ?? "Unassigned"} • {job.scheduled_date ?? "No date"}
                      </p>
                    </div>
                  </div>
                  <span className={`${cfg.color} text-xs px-2.5 py-1 rounded-full font-medium`}>
                    {cfg.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
