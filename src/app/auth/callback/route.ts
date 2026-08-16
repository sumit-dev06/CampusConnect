export const runtime = "edge";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";

const allowedDomains = (process.env.ALLOWED_EMAIL_DOMAINS ?? "")
  .split(",")
  .map((d) => d.trim().toLowerCase())
  .filter(Boolean);

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        if (allowedDomains.length > 0) {
          const domain = (user.email ?? "").split("@").pop()?.toLowerCase() ?? "";
          if (!allowedDomains.includes(domain) && !isAdminEmail(user.email)) {
            await supabase.auth.signOut();
            return NextResponse.redirect(`${origin}/login?error=Only%20NITH%20email%20accounts%20are%20allowed.%20This%20one%20is%20not%20on%20the%20list.`);
          }
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("roll_no, hostel, username")
          .eq("id", user.id)
          .maybeSingle();

        if (!profile?.roll_no || !profile?.hostel || !profile?.username) {
          return NextResponse.redirect(`${origin}/login?onboard=true`);
        }
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
