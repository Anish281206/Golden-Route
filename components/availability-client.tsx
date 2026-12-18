"use client";

import { useEffect, useState } from "react";
import { Activity, BedDouble, Check, Plus, Save, Stethoscope, Trash2, X } from "lucide-react";
import { availabilityService } from "@/lib/services/availability";
import type { AvailabilityCategory, AvailabilityItem } from "@/lib/services/types";

const categories: { title: AvailabilityCategory; description: string; icon: typeof Stethoscope }[] = [
  { title: "Doctors", description: "Specialists available to receive patients", icon: Stethoscope },
  { title: "Machines", description: "Diagnostic and critical care equipment", icon: Activity },
  { title: "Wards & beds", description: "Current capacity for incoming patients", icon: BedDouble },
];

export function AvailabilityClient() {
  const [items, setItems] = useState<AvailabilityItem[]>([]);
  const [draft, setDraft] = useState<AvailabilityItem[]>([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [newCategory, setNewCategory] = useState<AvailabilityCategory>("Doctors");
  const [newName, setNewName] = useState("");

  useEffect(() => {
    void availabilityService.list().then(setItems).catch((caught: unknown) => {
      setError(caught instanceof Error ? caught.message : "Unable to load availability.");
    }).finally(() => setLoading(false));
  }, []);

  function startEditing() {
    setDraft(items.map((item) => ({ ...item })));
    setEditing(true);
  }

  function cancelEditing() {
    setDraft(items.map((item) => ({ ...item })));
    setEditing(false);
    setError("");
  }

  function updateItem(id: string, changes: Partial<AvailabilityItem>) {
    setDraft((current) => current.map((item) => item.id === id ? { ...item, ...changes } : item));
  }

  function addItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;
    setDraft((current) => [...current, availabilityService.createItem(newCategory, name)]);
    setNewName("");
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      await availabilityService.save(draft);
      setItems(draft);
      setEditing(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save availability.");
    } finally {
      setSaving(false);
    }
  }

  const visibleItems = editing ? draft : items;

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-primary">HOSPITAL CAPACITY</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Availability</h1>
          <p className="mt-2 text-sm text-muted">Keep your team and resources current for incoming emergency requests.</p>
        </div>
        {!loading && (
          editing ? (
            <div className="flex gap-2">
              <button type="button" className="button-secondary" disabled={saving} onClick={cancelEditing}><X size={16} /> Cancel</button>
              <button type="button" className="button-primary" disabled={saving} onClick={save}><Save size={16} /> {saving ? "Saving…" : "Save changes"}</button>
            </div>
          ) : (
            <button type="button" className="button-primary" onClick={startEditing}><Activity size={16} /> Edit availability</button>
          )
        )}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {categories.map(({ title, description, icon: Icon }) => {
          const sectionItems = visibleItems.filter((item) => item.category === title);
          return (
            <section key={title} className="panel overflow-hidden">
              <div className="border-b border-line px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><Icon size={20} /></span>
                  <div><h2 className="font-bold">{title}</h2><p className="mt-0.5 text-xs text-muted">{description}</p></div>
                </div>
              </div>
              {sectionItems.length ? (
                <ul className="divide-y divide-line">
                  {sectionItems.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 px-5 py-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{item.name}</p>
                        {title === "Wards & beds" && (
                          editing ? (
                            <label className="mt-2 flex items-center gap-2 text-xs text-muted">
                              Available count
                              <input className="field-control !w-20 !px-2 !py-1" type="number" min={0} value={item.count ?? 0} onChange={(event) => updateItem(item.id, { count: Math.max(0, Number(event.target.value)) })} aria-label={`${item.name} available count`} />
                            </label>
                          ) : <p className="mt-1 text-xs text-muted">{item.count ?? 0} available</p>
                        )}
                        <span className={`mt-1 inline-flex items-center gap-1 text-xs font-medium ${item.available ? "text-emerald-800" : "text-slate-600"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${item.available ? "bg-emerald-600" : "bg-slate-400"}`} /> {item.available ? "Available" : "Unavailable"}
                        </span>
                      </div>
                      {editing && (
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateItem(item.id, { available: !item.available })}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${item.available ? "bg-emerald-100 text-emerald-900" : "bg-slate-100 text-slate-700"}`}
                            aria-label={`${item.available ? "Mark" : "Set"} ${item.name} ${item.available ? "unavailable" : "available"}`}
                            aria-pressed={item.available}
                          >
                            {item.available ? "Available" : "Unavailable"}
                          </button>
                          <button type="button" className="icon-button !h-9 !w-9 text-red-700 hover:bg-red-50" onClick={() => setDraft((current) => current.filter((entry) => entry.id !== item.id))} aria-label={`Remove ${item.name}`}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-6 text-sm text-muted">{editing ? "No items yet. Add one below." : "No availability added yet."}</p>
              )}
            </section>
          );
        })}
      </div>

      {editing && (
        <form onSubmit={addItem} className="panel mt-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:p-5">
          <div className="sm:w-48">
            <label htmlFor="availability-category" className="field-label">Resource type</label>
            <select id="availability-category" value={newCategory} onChange={(event) => setNewCategory(event.target.value as AvailabilityCategory)} className="field-control">
              {categories.map((category) => <option key={category.title}>{category.title}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label htmlFor="availability-name" className="field-label">Name</label>
            <input id="availability-name" value={newName} onChange={(event) => setNewName(event.target.value)} className="field-control" placeholder={newCategory === "Doctors" ? "e.g. Cardiologist, Orthopedic surgeon" : newCategory === "Machines" ? "e.g. X-ray, CT scan, MRI" : "e.g. ICU beds, General ward"} />
          </div>
          <button type="submit" className="button-secondary min-h-[42px]"><Plus size={16} /> Add item</button>
        </form>
      )}

      {!loading && items.length === 0 && !editing && (
        <div className="panel mt-5 flex flex-col items-center px-6 py-8 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary"><BedDouble size={22} /></span>
          <h2 className="mt-3 font-bold">No availability added yet</h2>
          <p className="mt-1 max-w-md text-sm leading-6 text-muted">Add your doctors, equipment, and available beds so response teams know what your hospital can support.</p>
          <button type="button" className="button-primary mt-4" onClick={startEditing}><Plus size={16} /> Add availability</button>
        </div>
      )}
      {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {loading && <div role="status" className="panel mt-6 p-8 text-center text-sm text-muted">Loading availability…</div>}
      {!loading && editing && <p className="mt-3 flex items-center gap-1.5 text-xs text-muted"><Check size={14} /> Changes are saved to this browser in the demo.</p>}
    </div>
  );
}
