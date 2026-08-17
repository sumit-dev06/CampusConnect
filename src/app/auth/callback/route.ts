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

        const cookieStore = request.headers.get("cookie");
        const onboardCookie = cookieStore?.split("; ").find(c => c.startsWith("cc_onboard="));
        
        if (onboardCookie) {
          try {
            const dataStr = onboardCookie.split("=")[1];
            if (dataStr) {
              const data = JSON.parse(decodeURIComponent(dataStr));
              
              await supabase.from("profiles").update({
                full_name: data.fullName || user.user_metadata?.full_name || user.user_metadata?.name || null,
                roll_no: data.rollNo,
                hostel: data.hostel,
                phone: data.phone || null,
              }).eq("id", user.id);
            }
          } catch (e) {
            console.error("Failed to parse onboard cookie", e);
          }
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("roll_no, hostel")
          .eq("id", user.id)
          .maybeSingle();

        // Check if the mandatory fields are still missing. (If they bypassed the login form somehow).
        if (!profile?.roll_no || !profile?.hostel) {
          // If we had to redirect them here, we'd need them to fill the form again.
          // Since the login page now requires the form, redirecting to /login is enough.
          return NextResponse.redirect(`${origin}/login?error=Please%20fill%20all%20required%20details`);
        }
      }

      const response = NextResponse.redirect(`${origin}${next}`);
      if (request.headers.get("cookie")?.includes("cc_onboard=")) {
        response.cookies.delete("cc_onboard");
      }
      return response;
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
