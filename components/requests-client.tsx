"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Check, Clock3, X } from "lucide-react";
import { requestService } from "@/lib/services/requests";
import type { PatientRequest } from "@/lib/services/types";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function groupLabel(value: string) {
  const date = new Date(value);
  const daysAgo = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86_400_000);
  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  const weekday = new Intl.DateTimeFormat("en", { weekday: "short" }).format(date);
  const calendarDate = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(date);
  return `${weekday}, ${calendarDate}`;
}

function dateTime(value: string) {
  const date = new Date(value);
  return {
    date: new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(date),
    day: new Intl.DateTimeFormat("en", { weekday: "long" }).format(date),
    time: new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(date),
  };
}

export function RequestsClient() {
  const [requests, setRequests] = useState<PatientRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = () => {
      void requestService.list().then(setRequests).catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : "Unable to load request history.");
      }).finally(() => setLoading(false));
    };
    load();
    return requestService.subscribe(load);
  }, []);

  const history = requests.filter((request) => request.status !== "pending");
  const groups = history.reduce<Record<string, PatientRequest[]>>((result, request) => {
    const label = groupLabel(request.receivedAt);
    (result[label] ??= []).push(request);
    return result;
  }, {});

  return (
    <div>
      <div>
        <p className="text-sm font-semibold text-primary">RESPONSE LOG</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Request history</h1>
        <p className="mt-2 text-sm text-muted">Review emergency requests your hospital has responded to.</p>
      </div>
      {error && <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {loading ? (
        <div className="panel mt-6 p-8 text-center text-sm text-muted">Loading request history…</div>
      ) : history.length === 0 ? (
        <div className="panel mt-6 flex min-h-64 flex-col items-center justify-center px-6 py-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary"><CalendarDays size={24} /></span>
          <h2 className="mt-4 text-lg font-bold">No request history</h2>
          <p className="mt-1 max-w-sm text-sm leading-6 text-muted">Accepted or declined requests will appear here once your team responds.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-7">
          {Object.entries(groups).map(([label, entries]) => (
            <section key={label} aria-labelledby={`group-${label}`}>
              <h2 id={`group-${label}`} className="mb-3 text-sm font-bold text-ink">{label}</h2>
              <div className="panel divide-y divide-line overflow-hidden">
                {entries.map((request) => {
                  const parts = dateTime(request.receivedAt);
                  const accepted = request.status === "accepted";
                  return (
                    <article key={request.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accepted ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>
                          {accepted ? <Check size={19} /> : <X size={19} />}
                        </span>
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">{request.emergencyType}</h3>
                          <p className="mt-1 text-sm text-muted">Age {request.age} · {request.severity} severity</p>
                          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                            <span>{parts.day}</span><span aria-hidden="true">·</span><span>{parts.date}</span><span aria-hidden="true">·</span><Clock3 size={13} /><span>{parts.time}</span>
                          </p>
                        </div>
                      </div>
                      <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${accepted ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-900"}`}>
                        {accepted ? "Accepted" : "Declined"}
                      </span>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
