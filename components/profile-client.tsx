"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Building2, Save } from "lucide-react";
import type { HospitalProfile } from "@/lib/services/types";
import { profileService } from "@/lib/services/profile";

const profileSchema = z.object({
  hospitalName: z.string().trim().min(2, "Enter the hospital name."),
  hospitalAddress: z.string().trim().min(5, "Enter the hospital address."),
  hospitalPhone: z.string().trim().regex(/^\+?[0-9\s()-]{7,20}$/, "Enter a valid phone number."),
});

type ProfileValues = z.infer<typeof profileSchema>;

export function ProfileClient({ initialProfile }: { initialProfile: HospitalProfile }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      hospitalName: initialProfile.hospitalName,
      hospitalAddress: initialProfile.hospitalAddress,
      hospitalPhone: initialProfile.hospitalPhone,
    },
  });

  async function onSubmit(values: ProfileValues) {
    setError("");
    setSaved(false);
    try {
      await profileService.update(values);
      setSaved(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update your profile.");
    }
  }

  const message = (field: keyof ProfileValues) => form.formState.errors[field]?.message;

  return (
    <div className="mx-auto max-w-3xl">
      <div>
        <p className="text-sm font-semibold text-primary">ACCOUNT SETTINGS</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Hospital profile</h1>
        <p className="mt-2 text-sm text-muted">Update the details associated with your hospital account.</p>
      </div>
      <section className="panel mt-6 p-5 sm:p-7">
        <div className="flex items-center gap-3 border-b border-line pb-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary"><Building2 size={21} /></span>
          <div><h2 className="font-bold">Hospital details</h2><p className="mt-0.5 text-xs text-muted">Stored securely in your Supabase authentication profile.</p></div>
        </div>
        {error && <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {saved && <p role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">Hospital details updated.</p>}
        <form className="mt-5 space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <div>
            <label className="field-label" htmlFor="profile-hospital-name">Hospital name</label>
            <input id="profile-hospital-name" className="field-control" autoComplete="organization" {...form.register("hospitalName")} />
            {message("hospitalName") && <p className="mt-1 text-xs text-red-700">{message("hospitalName")}</p>}
          </div>
          <div>
            <label className="field-label" htmlFor="profile-hospital-address">Hospital address</label>
            <textarea id="profile-hospital-address" rows={3} className="field-control resize-y" autoComplete="street-address" {...form.register("hospitalAddress")} />
            {message("hospitalAddress") && <p className="mt-1 text-xs text-red-700">{message("hospitalAddress")}</p>}
          </div>
          <div>
            <label className="field-label" htmlFor="profile-hospital-phone">Hospital phone number</label>
            <input id="profile-hospital-phone" type="tel" className="field-control" autoComplete="tel" {...form.register("hospitalPhone")} />
            {message("hospitalPhone") && <p className="mt-1 text-xs text-red-700">{message("hospitalPhone")}</p>}
          </div>
          <div className="flex justify-end border-t border-line pt-4">
            <button type="submit" className="button-primary" disabled={form.formState.isSubmitting}><Save size={16} /> {form.formState.isSubmitting ? "Saving…" : "Save profile"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
