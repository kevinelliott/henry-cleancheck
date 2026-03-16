import { createClient } from "@/lib/supabase/server";
import { BarChart3, Star, CheckCircle, AlertTriangle, TrendingUp } from "lucide-react";

export default async function ReportsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: company } = await supabase.from("companies").select("id").eq("owner_email", user?.email ?? "").single();

  let jobs: { status: string; client_rating: number | null; locations: { name: string } | null }[] = [];
  if (company) {
    const { data } = await supabase
      .from("jobs")
      .select("status,client_rating,locations(name)")
      .eq("company_id", company.id);
    jobs = (data ?? []) as unknown as typeof jobs;
  }

  const totalJobs = jobs.length;
  const completedJobs = jobs.filter((j) => ["completed", "reviewed"].includes(j.status)).length;
  const disputedJobs = jobs.filter((j) => j.status === "disputed").length;
  const ratedJobs = jobs.filter((j) => j.client_rating);
  const avgRating = ratedJobs.length > 0 ? ratedJobs.reduce((sum, j) => sum + (j.client_rating ?? 0), 0) / ratedJobs.length : 0;
  const completionRate = totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 0;

  const ratingDist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const j of ratedJobs) {
    if (j.client_rating && j.client_rating >= 1 && j.client_rating <= 5) {
      ratingDist[j.client_rating]++;
    }
  }

  // Per-location breakdown
  const locationMap: Record<string, { name: string; total: number; rated: number; ratingSum: number; disputed: number }> = {};
  for (const j of jobs) {
    const name = j.locations?.name ?? "Unknown";
    if (!locationMap[name]) locationMap[name] = { name, total: 0, rated: 0, ratingSum: 0, disputed: 0 };
    locationMap[name].total++;
    if (j.client_rating) { locationMap[name].rated++; locationMap[name].ratingSum += j.client_rating; }
    if (j.status === "disputed") locationMap[name].disputed++;
  }
  const locationStats = Object.values(locationMap).sort((a, b) => b.total - a.total);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-500 mt-1">Track client satisfaction and job performance</p>
      </div>

      {/* Summary Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Jobs", value: totalJobs, icon: BarChart3, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Completion Rate", value: `${completionRate}%`, icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Avg Client Rating", value: avgRating > 0 ? `${avgRating.toFixed(1)} ★` : "—", icon: Star, color: "text-yellow-600", bg: "bg-yellow-50" },
          { label: "Disputed Jobs", value: disputedJobs, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className={`w-10 h-10 ${s.bg} ${s.color} rounded-xl flex items-center justify-center mb-4`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{s.value}</div>
            <div className="text-sm text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Rating Distribution */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" /> Rating Distribution
          </h2>
          {ratedJobs.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No ratings yet. Complete jobs and get client reviews.</p>
          ) : (
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = ratingDist[stars] ?? 0;
                const pct = ratedJobs.length > 0 ? (count / ratedJobs.length) * 100 : 0;
                return (
                  <div key={stars} className="flex items-center gap-3">
                    <div className="flex items-center gap-1 w-16 shrink-0">
                      <span className="text-sm text-gray-600">{stars}</span>
                      <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                    </div>
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-yellow-400 h-2 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-500 w-6 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Per-Location Breakdown */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-600" /> Location Performance
          </h2>
          {locationStats.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No data yet.</p>
          ) : (
            <div className="space-y-4">
              {locationStats.map((loc) => (
                <div key={loc.name} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{loc.name}</p>
                    <p className="text-xs text-gray-400">{loc.total} job{loc.total !== 1 ? "s" : ""}</p>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    {loc.rated > 0 && (
                      <span className="text-yellow-600 font-semibold">
                        {(loc.ratingSum / loc.rated).toFixed(1)} ★
                      </span>
                    )}
                    {loc.disputed > 0 && (
                      <span className="text-red-600 font-semibold flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> {loc.disputed}
                      </span>
                    )}
                    {loc.rated === 0 && loc.disputed === 0 && (
                      <span className="text-gray-300 text-xs">No ratings</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
