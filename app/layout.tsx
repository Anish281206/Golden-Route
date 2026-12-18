import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "GoldenRoute | Hospital Response",
  description: "Coordinate emergency patient requests and hospital availability.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const user = data.user;
  const metadata = user?.user_metadata as Record<string, unknown> | undefined;
  const hospitalName = typeof metadata?.hospital_name === "string" ? metadata.hospital_name : "Hospital Portal";

  return (
    <html lang="en">
      <body>
        <AppShell isLoggedIn={Boolean(user)} hospitalName={hospitalName}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
