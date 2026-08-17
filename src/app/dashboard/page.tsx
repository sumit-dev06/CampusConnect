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
    redirect("/login");
  }

  if (!profile.roll_no || !profile.hostel) {
    redirect("/login?error=Please%20fill%20all%20required%20details");
  }

  return <DashboardShell profile={profile} />;
}
