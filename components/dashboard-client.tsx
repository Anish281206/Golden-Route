"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, BellRing, Check, Clock3, Plus, Radio, X } from "lucide-react";
import { requestService } from "@/lib/services/requests";
import type { PatientRequest, RequestStatus } from "@/lib/services/types";

function receivedLabel(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(date);
}

function playAlert() {
  const AudioContextConstructor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextConstructor) return Promise.reject(new Error("Audio alerts are not supported by this browser."));
  const context = new AudioContextConstructor();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = 880;
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.16, context.currentTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.5);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.52);
  return new Promise<void>((resolve, reject) => {
    oscillator.onended = () => {
      void context.close().then(resolve).catch(reject);
    };
    context.resume().catch(reject);
  });
}

const severityStyles = {
  critical: "border-red-500 bg-red-50/60 text-red-900",
  high: "border-amber-500 bg-amber-50/60 text-amber-950",
  moderate: "border-sky-500 bg-sky-50/60 text-sky-950",
};

const badgeStyles = {
  critical: "bg-red-100 text-red-900",
  high: "bg-amber-100 text-amber-950",
  moderate: "bg-sky-100 text-sky-900",
};

export function DashboardClient() {
  const [requests, setRequests] = useState<PatientRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [alertError, setAlertError] = useState("");
  const [highlightedIds, setHighlightedIds] = useState<string[]>([]);

  const refresh = useCallback(async () => {
    try {
      const all = await requestService.list();
      setRequests(all.filter((request) => request.status === "pending"));
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setSoundEnabled(window.localStorage.getItem("carebridge.alert-sound") === "enabled");
    let knownIds = new Set<string>();
    let initialized = false;
    const unsubscribe = requestService.subscribe(() => {
      void requestService.list().then((all) => {
        const pending = all.filter((request) => request.status === "pending");
        if (initialized) {
          const incoming = pending.filter((request) => !knownIds.has(request.id));
          if (incoming.length) {
            setHighlightedIds((previous) => [...new Set([...previous, ...incoming.map((item) => item.id)])]);
            window.setTimeout(() => {
              const incomingIds = incoming.map((item) => item.id);
              setHighlightedIds((previous) => previous.filter((id) => !incomingIds.includes(id)));
            }, 10_000);
            if (window.localStorage.getItem("carebridge.alert-sound") === "enabled") {
              void playAlert().catch(() => setAlertError("A new request arrived, but the alert sound could not play. Check your device audio."));
            }
          }
        }
        knownIds = new Set(pending.map((request) => request.id));
        initialized = true;
        setRequests(pending);
        setError("");
        setLoading(false);
      }).catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : "Unable to refresh requests.");
        setLoading(false);
      });
    });
    void requestService.list().then((all) => {
      const pending = all.filter((request) => request.status === "pending");
      knownIds = new Set(pending.map((request) => request.id));
      initialized = true;
      setRequests(pending);
      setLoading(false);
    }).catch((caught: unknown) => {
      setError(caught instanceof Error ? caught.message : "Unable to load requests.");
      setLoading(false);
    });
    return unsubscribe;
  }, [refresh]);

  async function respond(request: PatientRequest, status: Exclude<RequestStatus, "pending">) {
    setWorkingId(request.id);
    setError("");
    try {
      await requestService.respond(request.id, status);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update this request.");
    } finally {
      setWorkingId("");
    }
  }

  async function enableSound() {
    setAlertError("");
    try {
      await playAlert();
      window.localStorage.setItem("carebridge.alert-sound", "enabled");
      setSoundEnabled(true);
    } catch {
      setAlertError("Sound could not be enabled. Check your browser and device audio settings, then try again.");
    }
  }

  async function simulateRequest() {
    setError("");
    try {
      await requestService.simulateIncoming();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to simulate a request.");
    }
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-primary">RESPONSE CENTER</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Emergency requests</h1>
          <p className="mt-2 text-sm text-muted">Review incoming patient needs and let the response team know what you can support.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {process.env.NODE_ENV !== "production" && (
            <button type="button" className="button-secondary" onClick={simulateRequest}>
              <Plus size={16} /> Simulate incoming request
            </button>
          )}
          <button type="button" className={`button-secondary ${soundEnabled ? "!border-emerald-300 !bg-emerald-50 !text-emerald-900" : ""}`} onClick={enableSound}>
            <BellRing size={16} /> {soundEnabled ? "Alerts enabled" : "Enable alert sound"}
          </button>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between rounded-xl border border-primary/20 bg-primary-soft px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-primary"><Radio size={18} /></span>
          <div>
            <p className="text-sm font-semibold text-ink">Request monitoring is active</p>
            <p className="mt-0.5 text-xs text-muted">New requests appear here as soon as they are received.</p>
          </div>
        </div>
        <span className="hidden items-center gap-1.5 text-xs font-semibold text-emerald-800 sm:flex"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Listening</span>
      </div>

      {alertError && <p role="status" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">{alertError}</p>}
      {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-base font-bold">Pending requests <span className="ml-1 rounded-full bg-primary-soft px-2 py-0.5 text-xs text-primary">{requests.length}</span></h2>
        <span className="flex items-center gap-1.5 text-xs text-muted"><Clock3 size={14} /> Updated just now</span>
      </div>

      {loading ? (
        <div className="mt-4 panel p-8 text-center text-sm text-muted" role="status">Loading requests…</div>
      ) : requests.length === 0 ? (
        <div className="panel mt-4 flex min-h-64 flex-col items-center justify-center px-6 py-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary"><Activity size={25} /></span>
          <h3 className="mt-4 text-lg font-bold">No requests</h3>
          <p className="mt-1 max-w-sm text-sm leading-6 text-muted">There are no pending emergency requests right now. New requests will appear here.</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          {requests.map((request) => (
            <article key={request.id} className={`rounded-2xl border-l-4 p-5 shadow-panel transition ${severityStyles[request.severity]} ${highlightedIds.includes(request.id) ? "ring-4 ring-primary/25" : ""}`} aria-label={`${request.severity} ${request.emergencyType} request`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/80"><Activity size={21} /></span>
                  <div>
                    <p className="text-lg font-bold">{request.emergencyType}</p>
                    <p className="mt-1 text-sm text-slate-700">Patient age <span className="font-semibold">{request.age}</span></p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${badgeStyles[request.severity]}`}>{request.severity} severity</span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-black/10 pt-3 text-xs text-slate-700">
                <span className="flex items-center gap-1.5"><Clock3 size={14} /> Received {receivedLabel(request.receivedAt)}</span>
                {highlightedIds.includes(request.id) && <span className="font-bold text-primary-dark">NEW REQUEST</span>}
              </div>
              <div className="mt-4 flex gap-2">
                <button type="button" disabled={workingId === request.id} onClick={() => respond(request, "accepted")} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60">
                  <Check size={16} /> {workingId === request.id ? "Saving…" : "Accept"}
                </button>
                <button type="button" disabled={workingId === request.id} onClick={() => respond(request, "declined")} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-60">
                  <X size={16} /> Decline
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
