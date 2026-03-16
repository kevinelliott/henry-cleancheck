import Link from "next/link"
import Nav from "@/components/Nav"
import { MapPin, Plus } from "lucide-react"

const locations = [
  {
    id: "loc-1",
    name: "Downtown Office",
    address: "123 Main St, Suite 400",
    zones: ["Reception", "Open Office", "Kitchen", "Bathrooms x2", "Conference Room"],
    activeJobs: 2,
  },
  {
    id: "loc-2",
    name: "Riverside Medical Clinic",
    address: "88 River Rd",
    zones: ["Waiting Room", "Exam Room A", "Exam Room B", "Staff Lounge", "Bathrooms"],
    activeJobs: 1,
  },
  {
    id: "loc-3",
    name: "Sunset Apartments Complex",
    address: "450 Sunset Blvd",
    zones: ["Lobby", "Gym", "Laundry Room", "Hallways (Floors 1–4)", "Parking Garage"],
    activeJobs: 0,
  },
]

export default function LocationsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />

      <div className="pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Locations</h1>
              <p className="text-gray-500 mt-1">Manage your cleaning locations and zones</p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700 font-medium">
                ← Dashboard
              </Link>
              <button className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors inline-flex items-center gap-2">
                <Plus className="w-4 h-4" /> Add Location
              </button>
            </div>
          </div>

          <div className="grid gap-4">
            {locations.map((loc) => (
              <div key={loc.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div className="px-6 py-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                        <MapPin className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <h2 className="font-bold text-gray-900 text-lg">{loc.name}</h2>
                        <p className="text-sm text-gray-400">{loc.address}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {loc.activeJobs > 0 && (
                        <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                          {loc.activeJobs} active job{loc.activeJobs > 1 ? "s" : ""}
                        </span>
                      )}
                      <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium border border-emerald-200 hover:border-emerald-400 px-3 py-1.5 rounded-lg transition-all">
                        Edit
                      </button>
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                      Zones ({loc.zones.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {loc.zones.map((zone) => (
                        <span
                          key={zone}
                          className="inline-flex items-center bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full"
                        >
                          {zone}
                        </span>
                      ))}
                      <button className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 text-xs font-medium px-3 py-1.5 rounded-full hover:bg-emerald-100 transition-colors border border-dashed border-emerald-300">
                        <Plus className="w-3 h-3" /> Add Zone
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
