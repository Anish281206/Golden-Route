"use client";

import { createClient } from "@/lib/supabase/client";
import type { HospitalProfile } from "./types";

function normalizeContact(contact: string) {
  const value = contact.trim();
  return value.includes("@") ? value : value.replace(/[\s()-]/g, "");
}

export const authService = {
  async signIn(contact: string, password: string): Promise<void> {
    const supabase = createClient();
    const normalizedContact = normalizeContact(contact);
    const credentials = normalizedContact.includes("@")
      ? { email: normalizedContact, password }
      : { phone: normalizedContact, password };
    const { error } = await supabase.auth.signInWithPassword(credentials);
    if (error) throw new Error(error.message);
  },

  async signUp(contact: string, password: string, profile: HospitalProfile): Promise<void> {
    const supabase = createClient();
    const normalizedContact = normalizeContact(contact);
    const credentials = normalizedContact.includes("@")
      ? { email: normalizedContact, password }
      : { phone: normalizedContact, password };
    const { error } = await supabase.auth.signUp({
      ...credentials,
      options: {
        data: {
          hospital_name: profile.hospitalName,
          hospital_address: profile.hospitalAddress,
          hospital_phone: profile.hospitalPhone,
        },
      },
    });
    if (error) throw new Error(error.message);
  },

  async signOut(): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  },
};
