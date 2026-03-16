"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ShieldCheck,
  Star,
  CheckCircle,
  Clock,
  MapPin,
  AlertTriangle,
  Camera,
  MessageSquare,
} from "lucide-react";

interface Zone {
  id: string;
  name: string;
  checklist: string[];
  sort_order: number;
}

interface ZoneCompletion {
  id: string;
  zone_id: string;
  before_photo_url: string | null;
  after_photo_url: string | null;
  before_photo_at: string | null;
  after_photo_at: string | null;
  before_gps: { lat: number; lng: number } | null;
  after_gps: { lat: number; lng: number } | null;
  tasks_completed: string[];
  completed_at: string | null;
  rating: number | null;
  notes: string | null;
}

interface Job {
  id: string;
  status: string;
  scheduled_date: string | null;
  completed_at: string | null;
  cleaner_signature: string | null;
  cleaner_signed_at: string | null;
  client_rating: number | null;
  client_notes: string | null;
  client_signature: string | null;
  client_signed_at: string | null;
  locations: { name: string; address: string | null };
  cleaners: { name: string } | null;
}

interface Props {
  job: Job;
  zones: Zone[];
  completions: ZoneCompletion[];
  token: string;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function BeforeAfterComparison({ before, after }: { before: string | null; after: string | null }) {
  const [activeTab, setActiveTab] = useState<"split" | "before" | "after">("split");

  if (!before && !after) {
    return (
      <div className="bg-gray-50 rounded-2xl p-8 text-center">
        <Camera className="w-8 h-8 text-gray-300 mx-auto mb-2" />
        <p className="text-gray-400 text-sm">No photos captured for this zone</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-gray-200">
      <div className="flex border-b border-gray-100 bg-gray-50">
        {["split", "before", "after"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab as typeof activeTab)}
            className={`flex-1 py-2 text-xs font-medium transition-colors ${activeTab === tab ? "bg-white text-gray-900 shadow-sm" : "text-gray-400 hover:text-gray-600"}`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>
      {activeTab === "split" && (
        <div className="grid grid-cols-2 gap-0.5 bg-gray-200">
          <div className="relative bg-black">
            {before ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={before} alt="Before" className="w-full aspect-video object-cover" />
            ) : (
              <div className="w-full aspect-video bg-gray-800 flex items-center justify-center">
                <p className="text-gray-500 text-xs">No before photo</p>
              </div>
            )}
            <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full font-medium">Before</div>
          </div>
          <div className="relative bg-black">
            {after ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={after} alt="After" className="w-full aspect-video object-cover" />
            ) : (
              <div className="w-full aspect-video bg-gray-800 flex items-center justify-center">
                <p className="text-gray-500 text-xs">No after photo</p>
              </div>
            )}
            <div className="absolute top-2 left-2 bg-emerald-600 text-white text-xs px-2 py-0.5 rounded-full font-medium">After</div>
          </div>
        </div>
      )}
      {activeTab === "before" && before && (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={before} alt="Before" className="w-full aspect-video object-cover" />
          <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full font-medium">Before</div>
        </div>
      )}
      {activeTab === "after" && after && (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={after} alt="After" className="w-full aspect-video object-cover" />
          <div className="absolute top-2 left-2 bg-emerald-600 text-white text-xs px-2 py-0.5 rounded-full font-medium">After</div>
        </div>
      )}
    </div>
  );
}

export default function ClientReportPortal({ job, zones, completions, token }: Props) {
  const [zoneReviews, setZoneReviews] = useState<Record<string, { rating: number, notes: string }>>(
    completions.reduce((acc, c) => ({
      ...acc,
      [c.zone_id]: { rating: c.rating ?? 0, notes: c.notes ?? "" }
    }), {} as Record<string, { rating: number, notes: string }>)
  );
  const [signature, setSignature] = useState(job.client_signature ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(!!job.client_signed_at);
  const [hoveredZoneRating, setHoveredZoneRating] = useState<Record<string, number>>({});
  const supabase = createClient();

  const completionMap = completions.reduce((acc, c) => ({ ...acc, [c.zone_id]: c }), {} as Record<string, ZoneCompletion>);

  const totalTasks = zones.reduce((sum, z) => sum + z.checklist.length, 0);
  const completedTasks = zones.reduce((sum, z) => {
    const comp = completionMap[z.id];
    return sum + (comp?.tasks_completed?.length ?? 0);
  }, 0);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!signature) return;
    setSubmitting(true);

    // Update each zone completion
    for (const zoneId in zoneReviews) {
      const { rating, notes } = zoneReviews[zoneId];
      const comp = completionMap[zoneId];
      if (comp) {
        await supabase.from("zone_completions").update({
          rating: rating || null,
          notes: notes || null
        }).eq("id", comp.id);
      }
    }

    // Calculate average rating
    const ratings = Object.values(zoneReviews).map(r => r.rating).filter(r => r > 0);
    const avgRating = ratings.length > 0 ? Math.round(ratings.reduce((a, b) => a + b, 0) / ratings.length) : 0;

    const newStatus = avgRating <= 2 && avgRating > 0 ? "disputed" : "reviewed";
    await supabase.from("jobs").update({
      client_rating: avgRating || null,
      client_signature: signature,
      client_signed_at: new Date().toISOString(),
      status: newStatus,
    }).eq("id", job.id);

    setSubmitted(true);
    setSubmitting(false);
  }

  const isCompleted = ["completed", "reviewed", "disputed"].includes(job.status);

  if (!isCompleted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Job Not Yet Complete</h1>
          <p className="text-gray-500 text-sm">This cleaning job hasn&apos;t been completed yet. Check back once your cleaner has finished.</p>
          <div className="mt-4 bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-700"><strong>Location:</strong> {job.locations.name}</p>
            <p className="text-sm text-gray-500 mt-1">Status: <span className="capitalize">{job.status.replace("_", " ")}</span></p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span className="font-bold text-gray-900">CleanCheck</span>
            <span className="text-gray-400 text-sm">• Verified Cleaning Report</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">{job.locations.name}</h1>
          {job.locations.address && (
            <p className="text-sm text-gray-400 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {job.locations.address}
            </p>
          )}

          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-emerald-50 rounded-xl p-4 text-center">
              <div className="text-xl font-bold text-emerald-700">{zones.length}</div>
              <div className="text-xs text-emerald-600">Zones Cleaned</div>
            </div>
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <div className="text-xl font-bold text-blue-700">{completedTasks}/{totalTasks}</div>
              <div className="text-xs text-blue-600">Tasks Done</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <div className="text-xl font-bold text-gray-700">{formatDate(job.completed_at).split(",")[0]}</div>
              <div className="text-xs text-gray-500">Date</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        {/* Cleaner Info */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Job Details</h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-400">Cleaner:</span>{" "}
              <span className="text-gray-700 font-medium">{job.cleaners?.name ?? "Not assigned"}</span>
            </div>
            <div>
              <span className="text-gray-400">Completed:</span>{" "}
              <span className="text-gray-700">{formatDate(job.completed_at)}</span>
            </div>
            <div>
              <span className="text-gray-400">Cleaner Signature:</span>{" "}
              <span className="text-gray-700 font-medium">{job.cleaner_signature ?? "—"}</span>
            </div>
            <div>
              <span className="text-gray-400">Signed At:</span>{" "}
              <span className="text-gray-700">{formatDate(job.cleaner_signed_at)}</span>
            </div>
          </div>
        </div>

        {/* Zone-by-zone review */}
        <form onSubmit={submitReview} className="space-y-8">
          <div>
            <h2 className="font-semibold text-gray-900 mb-4 text-lg">Zone-by-Zone Evidence & Review</h2>
            <div className="space-y-6">
              {zones.map((zone) => {
                const comp = completionMap[zone.id];
                const allTasksDone = zone.checklist.length === 0 || zone.checklist.every((t) => comp?.tasks_completed?.includes(t));
                const review = zoneReviews[zone.id] || { rating: 0, notes: "" };

                return (
                  <div key={zone.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                      <h3 className="font-semibold text-gray-900">{zone.name}</h3>
                      <div className="flex items-center gap-2">
                        {comp?.before_photo_url && comp?.after_photo_url ? (
                          <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                            <CheckCircle className="w-3.5 h-3.5" /> Photos verified
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-red-400 text-xs font-medium bg-red-50 px-2 py-1 rounded-full border border-red-100">
                            <AlertTriangle className="w-3.5 h-3.5" /> Missing photos
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-6">
                      <BeforeAfterComparison before={comp?.before_photo_url ?? null} after={comp?.after_photo_url ?? null} />

                      {/* Timestamps & GPS */}
                      <div className="flex flex-wrap gap-4 mt-4 py-3 border-y border-gray-50">
                        {(comp?.before_photo_at || comp?.after_photo_at) && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-400">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Verified Timestamps</span>
                          </div>
                        )}
                        {(comp?.before_gps || comp?.after_gps) && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-400">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>GPS Verified Location</span>
                          </div>
                        )}
                      </div>

                      {/* Task checklist */}
                      {zone.checklist.length > 0 && (
                        <div className="mt-4 pb-4 border-b border-gray-50">
                          <p className="text-xs font-medium text-gray-500 mb-2 flex items-center justify-between">
                            <span>Tasks</span>
                            <span className={allTasksDone ? "text-emerald-600" : "text-yellow-600"}>
                              {comp?.tasks_completed?.length ?? 0}/{zone.checklist.length} completed
                            </span>
                          </p>
                          <div className="grid sm:grid-cols-2 gap-1.5">
                            {zone.checklist.map((task) => {
                              const done = comp?.tasks_completed?.includes(task) ?? false;
                              return (
                                <div key={task} className={`flex items-center gap-2 text-xs ${done ? "text-emerald-700" : "text-gray-400 line-through"}`}>
                                  <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${done ? "text-emerald-500" : "text-gray-200"}`} />
                                  {task}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Zone Rating & Notes */}
                      <div className="mt-6 pt-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900">Quality Rating</h4>
                            <p className="text-xs text-gray-500">How would you rate the cleaning of this zone?</p>
                          </div>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                disabled={submitted}
                                onMouseEnter={() => !submitted && setHoveredZoneRating(prev => ({ ...prev, [zone.id]: star }))}
                                onMouseLeave={() => !submitted && setHoveredZoneRating(prev => ({ ...prev, [zone.id]: 0 }))}
                                onClick={() => setZoneReviews(prev => ({
                                  ...prev,
                                  [zone.id]: { ...prev[zone.id], rating: star }
                                }))}
                                className={`transition-transform ${!submitted ? "hover:scale-110 active:scale-95" : ""}`}
                              >
                                <Star
                                  className={`w-6 h-6 transition-colors ${
                                    star <= (hoveredZoneRating[zone.id] || review.rating)
                                      ? "fill-yellow-400 text-yellow-400"
                                      : "text-gray-200"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="relative">
                          <MessageSquare className="absolute top-3 left-3 w-4 h-4 text-gray-400" />
                          <textarea
                            disabled={submitted}
                            value={review.notes}
                            onChange={(e) => setZoneReviews(prev => ({
                              ...prev,
                              [zone.id]: { ...prev[zone.id], notes: e.target.value }
                            }))}
                            placeholder="Add specific notes or feedback for this zone..."
                            rows={2}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none disabled:opacity-70"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Final Sign-off */}
          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center shadow-sm">
              <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
              <h2 className="font-bold text-gray-900 text-xl mb-2">Report Reviewed & Signed</h2>
              <p className="text-gray-500 text-sm mb-4">Your feedback has been submitted successfully.</p>
              <div className="inline-flex items-center gap-2 bg-white border border-emerald-100 px-4 py-2 rounded-full text-sm font-medium text-emerald-700">
                <ShieldCheck className="w-4 h-4" /> Digital Sign-off: {signature}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border-2 border-emerald-500 p-8 shadow-xl shadow-emerald-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-widest">Digital Sign-off</div>
              <h2 className="font-bold text-gray-900 text-lg mb-2">Final Confirmation</h2>
              <p className="text-sm text-gray-500 mb-6">Type your name below to complete the review and sign off on this cleaning report.</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Your Full Name</label>
                  <input
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                    required
                    placeholder="Signature (Full Legal Name)"
                    className="w-full border-2 border-gray-100 rounded-xl px-4 py-4 text-base font-medium focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!signature || submitting}
                  className="w-full bg-emerald-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-emerald-600 disabled:opacity-60 transition-all shadow-lg shadow-emerald-200 active:scale-[0.98]"
                >
                  {submitting ? "Processing..." : "Submit Review & Sign Off"}
                </button>

                <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest mt-4">
                  Signing this report confirms your inspection of the work documented above.
                </p>
              </div>
            </div>
          )}
        </form>
      </div>

      <footer className="text-center py-12 text-xs text-gray-300">
        Verified cleaning report powered by CleanCheck • {new Date().getFullYear()}
      </footer>
    </div>
  );
}
