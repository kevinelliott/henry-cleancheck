"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Briefcase, Plus, Clock, CheckCircle, AlertTriangle, ExternalLink, Copy } from "lucide-react";

interface Job {
  id: string;
  status: string;
  scheduled_date: string | null;
  clean_token: string;
  report_token: string;
  created_at: string;
  locations: { name: string } | null;
  cleaners: { name: string } | null;
}

interface LocationOption { id: string; name: string; }
interface CleanerOption { id: string; name: string; }

const statusConfig = {
  scheduled: { label: "Scheduled", color: "bg-blue-100 text-blue-700", icon: Clock },
  in_progress: { label: "In Progress", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  completed: { label: "Completed", color: "bg-emerald-100 text-emerald-700", icon: CheckCircle },
  reviewed: { label: "Reviewed", color: "bg-emerald-100 text-emerald-700", icon: CheckCircle },
  disputed: { label: "Disputed", color: "bg-red-100 text-red-700", icon: AlertTriangle },
};

function generateToken(): string {
  return Math.random().toString(36).substring(2, 12) + Math.random().toString(36).substring(2, 12);
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [locations, setLocations] = useState<LocationOption[]>([]);
  const [cleaners, setCleaners] = useState<CleanerOption[]>([]);
  const [company, setCompany] = useState<{ id: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [form, setForm] = useState({ location_id: "", cleaner_id: "", scheduled_date: "" });
  const [copied, setCopied] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: comp } = await supabase.from("companies").select("id").eq("owner_email", user.email ?? "").single();
    if (!comp) return;
    setCompany(comp);

    const [{ data: jobData }, { data: locData }, { data: cleanerData }] = await Promise.all([
      supabase.from("jobs").select("id,status,scheduled_date,clean_token,report_token,created_at,locations(name),cleaners(name)").eq("company_id", comp.id).order("created_at", { ascending: false }),
      supabase.from("locations").select("id,name").eq("company_id", comp.id).order("name"),
      supabase.from("cleaners").select("id,name").eq("company_id", comp.id).order("name"),
    ]);

    setJobs(jobData as unknown as Job[] ?? []);
    setLocations(locData ?? []);
    setCleaners(cleanerData ?? []);
    setLoading(false);
  }

  async function createJob(e: React.FormEvent) {
    e.preventDefault();
    if (!company || !form.location_id) return;
    const clean_token = generateToken();
    const report_token = generateToken();
    await supabase.from("jobs").insert({
      company_id: company.id,
      location_id: form.location_id,
      cleaner_id: form.cleaner_id || null,
      clean_token,
      report_token,
      scheduled_date: form.scheduled_date || null,
      status: "scheduled",
    });
    setShowForm(false);
    setForm({ location_id: "", cleaner_id: "", scheduled_date: "" });
    loadData();
  }

  function copyToClipboard(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  const filtered = statusFilter === "all" ? jobs : jobs.filter((j) => j.status === statusFilter);

  if (loading) return <div className="p-8 text-gray-400">Loading...</div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jobs</h1>
          <p className="text-gray-500 mt-1">Create and manage cleaning jobs</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create Job
        </button>
      </div>

      {showForm && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">New Job</h2>
          <form onSubmit={createJob} className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Location *</label>
              <select
                value={form.location_id}
                onChange={(e) => setForm({ ...form, location_id: e.target.value })}
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Select location...</option>
                {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Cleaner</label>
              <select
                value={form.cleaner_id}
                onChange={(e) => setForm({ ...form, cleaner_id: e.target.value })}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Unassigned</option>
                {cleaners.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Scheduled Date</label>
              <input
                type="date"
                value={form.scheduled_date}
                onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="flex gap-3 sm:col-span-3">
              <button type="submit" className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors">Create Job</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-700 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {["all", "scheduled", "in_progress", "completed", "reviewed", "disputed"].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${statusFilter === s ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
          >
            {s === "all" ? "All Jobs" : s.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
          <Briefcase className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No jobs found. Create your first job to get started.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Cleaner</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Links</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((job) => {
                const cfg = statusConfig[job.status as keyof typeof statusConfig] ?? statusConfig.scheduled;
                const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
                const cleanUrl = `${baseUrl}/clean/${job.clean_token}`;
                const reportUrl = `${baseUrl}/report/${job.report_token}`;
                return (
                  <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{job.locations?.name ?? "—"}</td>
                    <td className="px-6 py-4 text-gray-500">{job.cleaners?.name ?? "Unassigned"}</td>
                    <td className="px-6 py-4 text-gray-500">{job.scheduled_date ?? "—"}</td>
                    <td className="px-6 py-4">
                      <span className={`${cfg.color} text-xs px-2.5 py-1 rounded-full font-medium`}>{cfg.label}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => copyToClipboard(cleanUrl, `clean-${job.id}`)}
                          className="text-xs text-emerald-600 hover:text-emerald-700 font-medium inline-flex items-center gap-1"
                          title={cleanUrl}
                        >
                          {copied === `clean-${job.id}` ? "Copied!" : <><Copy className="w-3 h-3" /> Clean Link</>}
                        </button>
                        <a href={cleanUrl} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-gray-600">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={() => copyToClipboard(reportUrl, `report-${job.id}`)}
                          className="text-xs text-teal-600 hover:text-teal-700 font-medium inline-flex items-center gap-1"
                          title={reportUrl}
                        >
                          {copied === `report-${job.id}` ? "Copied!" : <><Copy className="w-3 h-3" /> Report Link</>}
                        </button>
                        <a href={reportUrl} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-gray-600">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
