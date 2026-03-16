import Link from "next/link"
import Nav from "@/components/Nav"
import { MapPin, Briefcase, Star, CheckCircle } from "lucide-react"

const stats = [
  { label: "Active Jobs", value: "12", icon: Briefcase, color: "bg-blue-100 text-blue-600" },
  { label: "Locations", value: "8", icon: MapPin, color: "bg-emerald-100 text-emerald-600" },
  { label: "Satisfaction", value: "94%", icon: Star, color: "bg-yellow-100 text-yellow-600" },
  { label: "Completed This Month", value: "47", icon: CheckCircle, color: "bg-teal-100 text-teal-600" },
]

const recentJobs = [
  { id: "JOB-001", location: "Downtown Office", cleaner: "Maria Garcia", status: "completed", date: "Mar 15, 2026" },
  { id: "JOB-002", location: "Sunset Apartments #4B", cleaner: "James Lee", status: "in_progress", date: "Mar 15, 2026" },
  { id: "JOB-003", location: "Riverside Medical Clinic", cleaner: "Sarah Chen", status: "scheduled", date: "Mar 16, 2026" },
  { id: "JOB-004", location: "Harbor View Hotel Rm 12", cleaner: "Tom Wilson", status: "completed", date: "Mar 14, 2026" },
  { id: "JOB-005", location: "Maple Street Townhouse", cleaner: "Maria Garcia", status: "disputed", date: "Mar 13, 2026" },
  { id: "JOB-006", location: "Tech Hub Co-working", cleaner: "James Lee", status: "completed", date: "Mar 13, 2026" },
]

const statusConfig: Record<string, { label: string; classes: string }> = {
  scheduled: { label: "Scheduled", classes: "bg-gray-100 text-gray-600" },
  in_progress: { label: "In Progress", classes: "bg-blue-100 text-blue-700" },
  completed: { label: "Completed", classes: "bg-emerald-100 text-emerald-700" },
  disputed: { label: "Disputed", classes: "bg-red-100 text-red-700" },
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />

      <div className="pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-500 mt-1">Welcome back. Here&apos;s what&apos;s happening today.</p>
            </div>
            <Link
              href="/dashboard/jobs"
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors"
            >
              + New Job
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {stats.map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-3xl font-extrabold text-gray-900">{value}</p>
                <p className="text-sm text-gray-500 mt-1">{label}</p>
              </div>
            ))}
          </div>

          {/* Nav tiles */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Locations", href: "/dashboard/locations", emoji: "📍" },
              { label: "Cleaners", href: "/dashboard/cleaners", emoji: "🧹" },
              { label: "Jobs", href: "/dashboard/jobs", emoji: "📋" },
              { label: "Pricing", href: "/pricing", emoji: "💳" },
            ].map(({ label, href, emoji }) => (
              <Link
                key={label}
                href={href}
                className="bg-white rounded-2xl border border-gray-200 hover:border-emerald-300 hover:shadow-md p-5 flex items-center gap-3 transition-all group"
              >
                <span className="text-2xl">{emoji}</span>
                <span className="font-semibold text-gray-700 group-hover:text-emerald-700 transition-colors">{label}</span>
              </Link>
            ))}
          </div>

          {/* Recent Jobs */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-900 text-lg">Recent Jobs</h2>
              <Link href="/dashboard/jobs" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                View all →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-left">
                    <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Job</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Cleaner</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentJobs.map((job) => {
                    const status = statusConfig[job.status]
                    return (
                      <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-mono font-medium text-gray-700">{job.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{job.location}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{job.cleaner}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.classes}`}>
                            {status.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-400">{job.date}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
