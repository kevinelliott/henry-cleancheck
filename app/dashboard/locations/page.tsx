"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { MapPin, Plus, Trash2, Edit3, ChevronRight, CheckCircle } from "lucide-react";

interface Location {
  id: string;
  name: string;
  address: string | null;
  company_id: string;
}

interface Zone {
  id: string;
  location_id: string;
  name: string;
  checklist: string[];
  sort_order: number;
}

export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [zones, setZones] = useState<Record<string, Zone[]>>({});
  const [company, setCompany] = useState<{ id: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingLoc, setEditingLoc] = useState<Location | null>(null);
  const [newName, setNewName] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [newZoneName, setNewZoneName] = useState("");
  const [newTask, setNewTask] = useState("");
  const supabase = createClient();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: comp } = await supabase.from("companies").select("id").eq("owner_email", user.email ?? "").single();
    if (!comp) return;
    setCompany(comp);

    const { data: locs } = await supabase.from("locations").select("*").eq("company_id", comp.id).order("created_at");
    setLocations(locs ?? []);

    if (locs && locs.length > 0) {
      const { data: zoneData } = await supabase.from("zones").select("*").in("location_id", locs.map((l) => l.id)).order("sort_order");
      const grouped: Record<string, Zone[]> = {};
      for (const z of zoneData ?? []) {
        if (!grouped[z.location_id]) grouped[z.location_id] = [];
        grouped[z.location_id].push(z);
      }
      setZones(grouped);
    }
    setLoading(false);
  }

  async function saveLocation(e: React.FormEvent) {
    e.preventDefault();
    if (!company) return;
    if (editingLoc) {
      await supabase.from("locations").update({ name: newName, address: newAddress || null }).eq("id", editingLoc.id);
    } else {
      await supabase.from("locations").insert({ name: newName, address: newAddress || null, company_id: company.id });
    }
    setShowForm(false);
    setEditingLoc(null);
    setNewName("");
    setNewAddress("");
    loadData();
  }

  async function deleteLocation(id: string) {
    if (!confirm("Delete this location and all its zones?")) return;
    await supabase.from("zones").delete().eq("location_id", id);
    await supabase.from("locations").delete().eq("id", id);
    loadData();
  }

  async function addZone(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedLocation || !newZoneName) return;
    const order = (zones[selectedLocation.id]?.length ?? 0);
    await supabase.from("zones").insert({ location_id: selectedLocation.id, name: newZoneName, checklist: [], sort_order: order });
    setNewZoneName("");
    loadData();
  }

  async function addTask(zone: Zone) {
    if (!newTask) return;
    const updated = [...zone.checklist, newTask];
    await supabase.from("zones").update({ checklist: updated }).eq("id", zone.id);
    setNewTask("");
    loadData();
  }

  async function removeTask(zone: Zone, task: string) {
    const updated = zone.checklist.filter((t) => t !== task);
    await supabase.from("zones").update({ checklist: updated }).eq("id", zone.id);
    loadData();
  }

  async function deleteZone(zoneId: string) {
    await supabase.from("zones").delete().eq("id", zoneId);
    loadData();
  }

  if (loading) return <div className="p-8 text-gray-400">Loading...</div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Locations</h1>
          <p className="text-gray-500 mt-1">Manage your cleaning locations and zone checklists</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditingLoc(null); setNewName(""); setNewAddress(""); }}
          className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Location
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">{editingLoc ? "Edit Location" : "New Location"}</h2>
          <form onSubmit={saveLocation} className="flex flex-col gap-4">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Location name (e.g. Downtown Office)"
              required
              className="border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="Address (optional)"
              className="border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <div className="flex gap-3">
              <button type="submit" className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors">Save</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingLoc(null); }} className="bg-gray-100 text-gray-700 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {locations.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
          <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 mb-4">No locations yet. Add your first cleaning location.</p>
        </div>
      )}

      <div className="space-y-4">
        {locations.map((loc) => (
          <div key={loc.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{loc.name}</p>
                  {loc.address && <p className="text-sm text-gray-400">{loc.address}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setSelectedLocation(selectedLocation?.id === loc.id ? null : loc);
                  }}
                  className="text-sm text-emerald-600 font-medium hover:text-emerald-700 inline-flex items-center gap-1"
                >
                  {selectedLocation?.id === loc.id ? "Hide Zones" : `Manage Zones (${zones[loc.id]?.length ?? 0})`}
                  <ChevronRight className={`w-4 h-4 transition-transform ${selectedLocation?.id === loc.id ? "rotate-90" : ""}`} />
                </button>
                <button
                  onClick={() => { setEditingLoc(loc); setNewName(loc.name); setNewAddress(loc.address ?? ""); setShowForm(true); }}
                  className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button onClick={() => deleteLocation(loc.id)} className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {selectedLocation?.id === loc.id && (
              <div className="border-t border-gray-100 px-6 py-4 bg-gray-50">
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  {(zones[loc.id] ?? []).map((zone) => (
                    <div key={zone.id} className="bg-white rounded-xl border border-gray-200 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-medium text-gray-900 text-sm">{zone.name}</span>
                        <button onClick={() => deleteZone(zone.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <ul className="space-y-1.5 mb-3">
                        {zone.checklist.map((task) => (
                          <li key={task} className="flex items-center justify-between text-xs text-gray-600 group">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              {task}
                            </div>
                            <button onClick={() => removeTask(zone, task)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                              ×
                            </button>
                          </li>
                        ))}
                      </ul>
                      <div className="flex gap-2">
                        <input
                          placeholder="Add task..."
                          className="flex-1 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); setNewTask((e.target as HTMLInputElement).value); addTask({ ...zone, checklist: zone.checklist }); (e.target as HTMLInputElement).value = ""; } }}
                        />
                        <button
                          onClick={() => { if (newTask) addTask(zone); }}
                          className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-emerald-700 transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={addZone} className="flex gap-2">
                  <input
                    value={newZoneName}
                    onChange={(e) => setNewZoneName(e.target.value)}
                    placeholder="New zone name (e.g. Kitchen, Bathroom)"
                    className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button type="submit" className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors inline-flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Add Zone
                  </button>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
