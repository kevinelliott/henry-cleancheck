"use client";
import { useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ShieldCheck,
  Camera,
  CheckCircle,
  AlertCircle,
  MapPin,
  Lock,
  Upload,
  CheckSquare,
  Square,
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
  before_gps: { lat: number; lng: number } | null;
  after_gps: { lat: number; lng: number } | null;
  tasks_completed: string[];
  completed_at: string | null;
}

interface Job {
  id: string;
  status: string;
  cleaner_signature: string | null;
  locations: { name: string; address: string | null };
  cleaners: { name: string } | null;
}

interface Props {
  job: Job;
  zones: Zone[];
  completions: ZoneCompletion[];
  token: string;
}

type PhotoType = "before" | "after";

export default function CleanerPortal({ job, zones, completions: initialCompletions, token }: Props) {
  const [completions, setCompletions] = useState<Record<string, ZoneCompletion>>(
    initialCompletions.reduce((acc, c) => ({ ...acc, [c.zone_id]: c }), {} as Record<string, ZoneCompletion>)
  );
  const [uploading, setUploading] = useState<string | null>(null);
  const [signature, setSignature] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(job.status === "completed" || job.status === "reviewed");
  const [activeZone, setActiveZone] = useState<string>(zones[0]?.id ?? "");
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingUpload, setPendingUpload] = useState<{ zoneId: string; type: PhotoType } | null>(null);

  async function getGPS(): Promise<{ lat: number; lng: number } | null> {
    return new Promise((resolve) => {
      if (!navigator.geolocation) { resolve(null); return; }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => resolve(null),
        { timeout: 5000 }
      );
    });
  }

  async function uploadPhoto(zoneId: string, type: PhotoType, file: File) {
    setUploading(`${zoneId}-${type}`);
    const gps = await getGPS();
    const timestamp = new Date().toISOString();
    const fileName = `${job.id}/${zoneId}/${type}-${Date.now()}.${file.name.split(".").pop()}`;

    const { data: uploadData, error } = await supabase.storage
      .from("job-photos")
      .upload(fileName, file, { upsert: true });

    if (error) {
      console.error("Upload error:", error);
      setUploading(null);
      return;
    }

    const { data: urlData } = supabase.storage.from("job-photos").getPublicUrl(uploadData.path);
    const photoUrl = urlData.publicUrl;

    const existing = completions[zoneId];

    if (existing) {
      const update: Record<string, unknown> = {
        [`${type}_photo_url`]: photoUrl,
        [`${type}_photo_at`]: timestamp,
        [`${type}_gps`]: gps,
      };
      const { data } = await supabase.from("zone_completions").update(update).eq("id", existing.id).select().single();
      if (data) setCompletions((prev) => ({ ...prev, [zoneId]: data as ZoneCompletion }));
    } else {
      const insert: Record<string, unknown> = {
        job_id: job.id,
        zone_id: zoneId,
        tasks_completed: [],
        [`${type}_photo_url`]: photoUrl,
        [`${type}_photo_at`]: timestamp,
        [`${type}_gps`]: gps,
      };
      const { data } = await supabase.from("zone_completions").insert(insert).select().single();
      if (data) setCompletions((prev) => ({ ...prev, [zoneId]: data as ZoneCompletion }));
    }

    // Mark job as in_progress
    if (job.status === "scheduled") {
      await supabase.from("jobs").update({ status: "in_progress", started_at: new Date().toISOString() }).eq("id", job.id);
    }

    setUploading(null);
  }

  async function toggleTask(zone: Zone, task: string) {
    const existing = completions[zone.id];
    const currentTasks = existing?.tasks_completed ?? [];
    const newTasks = currentTasks.includes(task)
      ? currentTasks.filter((t) => t !== task)
      : [...currentTasks, task];

    if (existing) {
      const { data } = await supabase.from("zone_completions").update({ tasks_completed: newTasks }).eq("id", existing.id).select().single();
      if (data) setCompletions((prev) => ({ ...prev, [zone.id]: data as ZoneCompletion }));
    } else {
      const { data } = await supabase.from("zone_completions").insert({ job_id: job.id, zone_id: zone.id, tasks_completed: newTasks }).select().single();
      if (data) setCompletions((prev) => ({ ...prev, [zone.id]: data as ZoneCompletion }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || !signature) return;
    setSubmitting(true);

    await supabase.from("jobs").update({
      status: "completed",
      completed_at: new Date().toISOString(),
      cleaner_signature: signature,
      cleaner_signed_at: new Date().toISOString(),
    }).eq("id", job.id);

    // Mark all zones as completed
    for (const zone of zones) {
      const comp = completions[zone.id];
      if (comp && !comp.completed_at) {
        await supabase.from("zone_completions").update({ completed_at: new Date().toISOString() }).eq("id", comp.id);
      }
    }

    setSubmitted(true);
    setSubmitting(false);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !pendingUpload) return;
    uploadPhoto(pendingUpload.zoneId, pendingUpload.type, file);
    e.target.value = "";
  }

  function triggerUpload(zoneId: string, type: PhotoType) {
    setPendingUpload({ zoneId, type });
    fileInputRef.current?.click();
  }

  const canSubmit = zones.every((zone) => {
    const comp = completions[zone.id];
    return comp?.before_photo_url && comp?.after_photo_url;
  });

  if (submitted) {
    return (
      <div className="min-h-screen bg-emerald-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Job Complete!</h1>
          <p className="text-gray-500 mb-4">All zones have been documented and submitted.</p>
          <div className="bg-gray-50 rounded-2xl p-4 text-left">
            <p className="text-sm font-medium text-gray-700">Location: <span className="font-normal text-gray-500">{job.locations.name}</span></p>
            <p className="text-sm font-medium text-gray-700 mt-1">Signed by: <span className="font-normal text-gray-500">{job.cleaner_signature || signature}</span></p>
            <p className="text-sm font-medium text-gray-700 mt-1">Zones: <span className="font-normal text-gray-500">{zones.length} completed</span></p>
          </div>
        </div>
      </div>
    );
  }

  const activeZoneData = zones.find((z) => z.id === activeZone);
  const activeComp = completions[activeZone];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 py-4">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span className="font-bold text-gray-900">CleanCheck</span>
          </div>
          <h1 className="text-lg font-bold text-gray-900">{job.locations.name}</h1>
          {job.locations.address && (
            <p className="text-sm text-gray-400 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {job.locations.address}
            </p>
          )}
        </div>

        {/* Zone tabs */}
        <div className="flex overflow-x-auto gap-1 px-4 pb-3 no-scrollbar">
          {zones.map((zone) => {
            const comp = completions[zone.id];
            const hasPhotos = comp?.before_photo_url && comp?.after_photo_url;
            return (
              <button
                key={zone.id}
                onClick={() => setActiveZone(zone.id)}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-colors ${
                  activeZone === zone.id
                    ? "bg-emerald-600 text-white"
                    : hasPhotos
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {hasPhotos ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                {zone.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Zone content */}
      {activeZoneData && (
        <div className="px-4 py-6 max-w-lg mx-auto space-y-6">
          <h2 className="text-xl font-bold text-gray-900">{activeZoneData.name}</h2>

          {/* Before Photo */}
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                <Camera className="w-4 h-4 text-blue-500" />
                Before Photo
                <span className="text-red-500 text-xs">*Required</span>
              </h3>
              {activeComp?.before_photo_url && (
                <CheckCircle className="w-4 h-4 text-emerald-500" />
              )}
            </div>
            {activeComp?.before_photo_url ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={activeComp.before_photo_url} alt="Before" className="w-full aspect-video object-cover" />
                {activeComp.before_gps && (
                  <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-lg flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    GPS: {activeComp.before_gps.lat.toFixed(4)}, {activeComp.before_gps.lng.toFixed(4)}
                  </div>
                )}
                <button
                  onClick={() => triggerUpload(activeZone, "before")}
                  disabled={!!uploading}
                  className="absolute top-2 right-2 bg-white/90 text-gray-700 px-3 py-1.5 rounded-xl text-xs font-medium shadow-sm hover:bg-white"
                >
                  Retake
                </button>
              </div>
            ) : (
              <button
                onClick={() => triggerUpload(activeZone, "before")}
                disabled={!!uploading}
                className="w-full py-12 flex flex-col items-center gap-3 text-gray-400 hover:bg-gray-50 transition-colors active:bg-gray-100"
              >
                {uploading === `${activeZone}-before` ? (
                  <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Upload className="w-10 h-10" />
                )}
                <span className="text-sm font-medium">
                  {uploading === `${activeZone}-before` ? "Uploading..." : "Tap to take BEFORE photo"}
                </span>
              </button>
            )}
          </div>

          {/* Task Checklist */}
          {activeZoneData.checklist.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="font-semibold text-gray-800 text-sm">Task Checklist</h3>
              </div>
              <div className="divide-y divide-gray-50">
                {activeZoneData.checklist.map((task) => {
                  const done = activeComp?.tasks_completed?.includes(task) ?? false;
                  return (
                    <button
                      key={task}
                      onClick={() => toggleTask(activeZoneData, task)}
                      className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 active:bg-gray-100 transition-colors"
                    >
                      {done ? (
                        <CheckSquare className="w-5 h-5 text-emerald-500 shrink-0" />
                      ) : (
                        <Square className="w-5 h-5 text-gray-300 shrink-0" />
                      )}
                      <span className={`text-sm ${done ? "text-emerald-700 font-medium" : "text-gray-700"}`}>
                        {task}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* After Photo — only show after before photo taken */}
          <div className={`bg-white rounded-2xl border-2 overflow-hidden transition-opacity ${!activeComp?.before_photo_url ? "opacity-40 pointer-events-none border-dashed border-gray-200" : "border-emerald-200"}`}>
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-500" />
                After Photo
                <span className="text-red-500 text-xs">*Required</span>
                {!activeComp?.before_photo_url && <Lock className="w-3.5 h-3.5 text-gray-400" />}
              </h3>
              {activeComp?.after_photo_url && (
                <CheckCircle className="w-4 h-4 text-emerald-500" />
              )}
            </div>
            {activeComp?.after_photo_url ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={activeComp.after_photo_url} alt="After" className="w-full aspect-video object-cover" />
                {activeComp.after_gps && (
                  <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-lg flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    GPS: {activeComp.after_gps.lat.toFixed(4)}, {activeComp.after_gps.lng.toFixed(4)}
                  </div>
                )}
                <button
                  onClick={() => triggerUpload(activeZone, "after")}
                  disabled={!!uploading}
                  className="absolute top-2 right-2 bg-white/90 text-gray-700 px-3 py-1.5 rounded-xl text-xs font-medium shadow-sm hover:bg-white"
                >
                  Retake
                </button>
              </div>
            ) : (
              <button
                onClick={() => triggerUpload(activeZone, "after")}
                disabled={!!uploading || !activeComp?.before_photo_url}
                className="w-full py-12 flex flex-col items-center gap-3 text-gray-400 hover:bg-gray-50 transition-colors active:bg-gray-100"
              >
                {uploading === `${activeZone}-after` ? (
                  <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Upload className="w-10 h-10" />
                )}
                <span className="text-sm font-medium">
                  {uploading === `${activeZone}-after` ? "Uploading..." : "Tap to take AFTER photo"}
                </span>
              </button>
            )}
          </div>

          {/* Zone completion indicator */}
          {activeComp?.before_photo_url && activeComp?.after_photo_url && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <p className="text-emerald-800 text-sm font-medium">Zone documented! Move to the next zone.</p>
            </div>
          )}
        </div>
      )}

      {/* Submit section */}
      <div className="px-4 py-6 max-w-lg mx-auto">
        <div className={`bg-white rounded-2xl border-2 p-6 transition-all ${canSubmit ? "border-emerald-300" : "border-gray-200 opacity-60"}`}>
          <div className="flex items-center gap-2 mb-4">
            {canSubmit ? (
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            ) : (
              <Lock className="w-5 h-5 text-gray-400" />
            )}
            <h3 className="font-semibold text-gray-900">
              {canSubmit ? "Ready to Submit" : "Complete All Zones to Submit"}
            </h3>
          </div>

          {!canSubmit && (
            <div className="space-y-2 mb-4">
              {zones.map((zone) => {
                const comp = completions[zone.id];
                const hasBefore = !!comp?.before_photo_url;
                const hasAfter = !!comp?.after_photo_url;
                return (
                  <div key={zone.id} className="flex items-center justify-between text-xs text-gray-500">
                    <span>{zone.name}</span>
                    <div className="flex items-center gap-2">
                      <span className={hasBefore ? "text-emerald-500" : "text-red-400"}>Before: {hasBefore ? "✓" : "✗"}</span>
                      <span className={hasAfter ? "text-emerald-500" : "text-red-400"}>After: {hasAfter ? "✓" : "✗"}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {canSubmit && (
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your legal name (digital signature)
                </label>
                <input
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  required
                  placeholder="Type your full legal name"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-xs text-gray-400 mt-1.5">
                  By signing, you certify all zones have been cleaned as documented.
                </p>
              </div>
              <button
                type="submit"
                disabled={!signature || submitting}
                className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold text-base hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                {submitting ? "Submitting..." : "Submit Completed Job"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
