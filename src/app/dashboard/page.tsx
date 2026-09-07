import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardShell from "@/components/DashboardShell";

export const metadata = {
  title: "Dashboard | CampusConnect NITH",
};

export const runtime = "edge";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    redirect("/login?onboard=true");
  }

  if (!profile.roll_no || !profile.hostel || !profile.username) {
    redirect("/login?onboard=true");
  }

  return <DashboardShell profile={profile} />;
}
