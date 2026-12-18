import type { HospitalProfile } from "./types";
import { createClient } from "@/lib/supabase/client";

export const profileService = {
  async update(profile: HospitalProfile): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      data: {
        hospital_name: profile.hospitalName,
        hospital_address: profile.hospitalAddress,
        hospital_phone: profile.hospitalPhone,
      },
    });
    if (error) throw new Error(error.message);
  },
};
