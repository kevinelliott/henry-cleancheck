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
  const [rating, setRating] = useState(job.client_rating ?? 0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [notes, setNotes] = useState(job.client_notes ?? "");
  const [signature, setSignature] = useState(job.client_signature ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(!!job.client_signed_at);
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

    const newStatus = rating <= 2 ? "disputed" : "reviewed";
    await supabase.from("jobs").update({
      client_rating: rating || null,
      client_notes: notes || null,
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
        <div>
          <h2 className="font-semibold text-gray-900 mb-4 text-lg">Zone-by-Zone Evidence</h2>
          <div className="space-y-6">
            {zones.map((zone) => {
              const comp = completionMap[zone.id];
              const allTasksDone = zone.checklist.length === 0 || zone.checklist.every((t) => comp?.tasks_completed?.includes(t));
              return (
                <div key={zone.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">{zone.name}</h3>
                    <div className="flex items-center gap-2">
                      {comp?.before_photo_url && comp?.after_photo_url ? (
                        <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
                          <CheckCircle className="w-3.5 h-3.5" /> Photos verified
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-400 text-xs font-medium">
                          <AlertTriangle className="w-3.5 h-3.5" /> Missing photos
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-6">
                    <BeforeAfterComparison before={comp?.before_photo_url ?? null} after={comp?.after_photo_url ?? null} />

                    {/* Timestamps */}
                    {(comp?.before_photo_at || comp?.after_photo_at) && (
                      <div className="grid grid-cols-2 gap-4 mt-4 text-xs text-gray-400">
                        <div>
                          <span className="font-medium text-gray-500">Before taken:</span><br />
                          {formatDate(comp.before_photo_at)}
                        </div>
                        <div>
                          <span className="font-medium text-gray-500">After taken:</span><br />
                          {formatDate(comp.after_photo_at)}
                        </div>
                      </div>
                    )}

                    {/* GPS */}
                    {(comp?.before_gps || comp?.after_gps) && (
                      <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-400">
                        <MapPin className="w-3.5 h-3.5" />
                        GPS verified location
                        {comp.before_gps && <span className="text-gray-300">({comp.before_gps.lat.toFixed(4)}, {comp.before_gps.lng.toFixed(4)})</span>}
                      </div>
                    )}

                    {/* Task checklist */}
                    {zone.checklist.length > 0 && (
                      <div className="mt-4">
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
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Client Review Form */}
        {submitted ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center">
            <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
            <h2 className="font-bold text-gray-900 text-lg mb-1">Thank you for your review!</h2>
            <p className="text-gray-500 text-sm mb-3">Your feedback has been recorded.</p>
            {job.client_rating && (
              <div className="flex justify-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < job.client_rating! ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-1">Your Review</h2>
            <p className="text-sm text-gray-400 mb-6">How satisfied are you with today&apos;s cleaning?</p>
            <form onSubmit={submitReview} className="space-y-6">
              {/* Star rating */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Overall Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      onClick={() => setRating(star)}
                      className="transition-transform hover:scale-110 active:scale-95"
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          star <= (hoveredRating || rating)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-200"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <p className="text-sm text-gray-500 mt-2">
                    {rating === 5 ? "Excellent!" : rating === 4 ? "Very Good" : rating === 3 ? "Good" : rating === 2 ? "Fair" : "Poor"}
                  </p>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes (optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any comments about the cleaning quality..."
                  rows={3}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              {/* Signature */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your name (digital sign-off)
                </label>
                <input
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  required
                  placeholder="Type your full name to sign off"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-xs text-gray-400 mt-1.5">
                  Your signature confirms you have reviewed the cleaning report.
                </p>
              </div>

              {rating <= 2 && rating > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                  <p className="text-red-700 text-sm">This low rating will flag the job as disputed for review.</p>
                </div>
              )}

              <button
                type="submit"
                disabled={!signature || submitting}
                className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                {submitting ? "Submitting..." : "Submit Review & Sign Off"}
              </button>
            </form>
          </div>
        )}
      </div>

      <footer className="text-center py-8 text-xs text-gray-300">
        Verified cleaning report powered by CleanCheck
      </footer>
    </div>
  );
}
