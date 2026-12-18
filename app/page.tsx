import Link from "next/link";
import { Activity, ArrowRight, BellRing, ClipboardCheck, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl">
      <section className="grid items-center gap-10 py-8 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary-dark">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            CONNECTED CARE, WHEN IT MATTERS
          </div>
          <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[58px]">
            Every minute matters. <span className="text-primary">Be ready.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
            A clearer way for hospital teams to receive emergency requests, respond with confidence, and keep critical resources up to date.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/signup" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark">
              Register your hospital <ArrowRight size={17} />
            </Link>
            <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-slate-50">
              Staff login
            </Link>
          </div>
          <p className="mt-4 text-xs text-muted">For hospital staff coordinating emergency care.</p>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-[34px] bg-primary/10 blur-2xl" aria-hidden="true" />
          <div className="panel relative overflow-hidden p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
              <div>
                <p className="text-xs font-bold tracking-wide text-primary">LIVE RESPONSE OVERVIEW</p>
                <h2 className="mt-1 text-lg font-bold">Emergency requests</h2>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-800">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" /> Live
              </span>
            </div>
            <div className="space-y-3 py-5">
              <div className="rounded-xl border-l-4 border-red-500 bg-red-50/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-red-700"><Activity size={20} /></span>
                    <div><p className="font-bold">Cardiac emergency</p><p className="mt-1 text-xs text-muted">Age 64 · Received just now</p></div>
                  </div>
                  <span className="rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold uppercase text-red-800">Critical</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <span className="rounded-md bg-emerald-600 px-4 py-2 text-xs font-semibold text-white">Accept</span>
                  <span className="rounded-md bg-red-700 px-4 py-2 text-xs font-semibold text-white">Decline</span>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-line bg-white p-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary"><ClipboardCheck size={19} /></span>
                <div className="flex-1"><p className="text-sm font-semibold">Response recorded</p><p className="mt-1 text-xs text-muted">Your team stays in the loop</p></div>
                <ShieldCheck className="text-emerald-600" size={20} />
              </div>
            </div>
            <div className="flex items-center gap-2 border-t border-line pt-4 text-xs text-muted">
              <BellRing size={15} className="text-primary" /> Quick decisions. Clear communication.
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 pb-8 sm:grid-cols-3 sm:pb-12">
        {[
          ["Respond quickly", "See new requests clearly and share your decision in a few clicks."],
          ["Know what is available", "Keep doctors, equipment, and beds visible to the response network."],
          ["Stay coordinated", "Review past responses and keep your hospital profile current."],
        ].map(([title, description], index) => (
          <article key={title} className="rounded-xl border border-line bg-white p-5">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-sm font-bold text-primary">{`0${index + 1}`}</div>
            <h2 className="font-bold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
