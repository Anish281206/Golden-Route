import { createClient } from "@/lib/supabase/server";
import { ProfileClient } from "@/components/profile-client";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const metadata = data.user?.user_metadata as Record<string, unknown> | undefined;

  return (
    <ProfileClient
      initialProfile={{
        hospitalName: typeof metadata?.hospital_name === "string" ? metadata.hospital_name : "",
        hospitalAddress: typeof metadata?.hospital_address === "string" ? metadata.hospital_address : "",
        hospitalPhone: typeof metadata?.hospital_phone === "string" ? metadata.hospital_phone : "",
      }}
    />
  );
}
