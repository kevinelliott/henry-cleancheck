"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Users, Plus, Trash2, Edit3, Mail, Phone } from "lucide-react";

interface Cleaner {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company_id: string;
  created_at: string;
}

export default function CleanersPage() {
  const [cleaners, setCleaners] = useState<Cleaner[]>([]);
  const [company, setCompany] = useState<{ id: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Cleaner | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const supabase = createClient();

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: comp } = await supabase.from("companies").select("id").eq("owner_email", user.email ?? "").single();
    if (!comp) return;
    setCompany(comp);
    const { data } = await supabase.from("cleaners").select("*").eq("company_id", comp.id).order("name");
    setCleaners(data ?? []);
    setLoading(false);
  }

  async function saveCleaner(e: React.FormEvent) {
    e.preventDefault();
    if (!company) return;
    if (editing) {
      await supabase.from("cleaners").update({ name: form.name, email: form.email || null, phone: form.phone || null }).eq("id", editing.id);
    } else {
      await supabase.from("cleaners").insert({ ...form, email: form.email || null, phone: form.phone || null, company_id: company.id });
    }
    setShowForm(false);
    setEditing(null);
    setForm({ name: "", email: "", phone: "" });
    loadData();
  }

  async function deleteCleaner(id: string) {
    if (!confirm("Delete this cleaner?")) return;
    await supabase.from("cleaners").delete().eq("id", id);
    loadData();
  }

  if (loading) return <div className="p-8 text-gray-400">Loading...</div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cleaners</h1>
          <p className="text-gray-500 mt-1">Manage your cleaning team members</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null); setForm({ name: "", email: "", phone: "" }); }}
          className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Cleaner
        </button>
      </div>

      {showForm && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">{editing ? "Edit Cleaner" : "New Cleaner"}</h2>
          <form onSubmit={saveCleaner} className="grid sm:grid-cols-3 gap-4">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full name"
              required
              className="border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Email (optional)"
              type="email"
              className="border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone (optional)"
              className="border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <div className="flex gap-3 sm:col-span-3">
              <button type="submit" className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors">Save</button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="bg-gray-100 text-gray-700 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {cleaners.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
          <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No cleaners yet. Add your team members.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cleaners.map((cleaner) => (
            <div key={cleaner.id} className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center">
                  <span className="text-teal-700 font-bold text-lg">{cleaner.name.charAt(0).toUpperCase()}</span>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => { setEditing(cleaner); setForm({ name: cleaner.name, email: cleaner.email ?? "", phone: cleaner.phone ?? "" }); setShowForm(true); }}
                    className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteCleaner(cleaner.id)} className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{cleaner.name}</h3>
              <div className="space-y-1.5">
                {cleaner.email && (
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    {cleaner.email}
                  </div>
                )}
                {cleaner.phone && (
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    {cleaner.phone}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
