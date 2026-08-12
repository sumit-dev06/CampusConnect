"use server";

import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { isAdminEmail } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

function getAdminClient() {
  return createSupabaseAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!
  );
}

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isAdminEmail(user.email)) {
    throw new Error("Unauthorized");
  }
}

export async function deletePostAsAdmin(postId: string) {
  await verifyAdmin();
  const supabase = getAdminClient();
  await supabase.from("tech_posts").delete().eq("id", postId);
}

export async function deleteCommentAsAdmin(commentId: string) {
  await verifyAdmin();
  const supabase = getAdminClient();
  await supabase.from("tech_comments").delete().eq("id", commentId);
}

export async function deleteItemAsAdmin(itemId: string) {
  await verifyAdmin();
  const supabase = getAdminClient();
  await supabase.from("items").delete().eq("id", itemId);
}

export async function deleteReportAsAdmin(reportId: string) {
  await verifyAdmin();
  const supabase = getAdminClient();
  await supabase.from("lost_found").delete().eq("id", reportId);
}

export async function deleteUserAsAdmin(userId: string) {
  await verifyAdmin();
  const supabase = getAdminClient();
  // Deleting from auth.users will cascade delete the profile and all related posts/items.
  await supabase.auth.admin.deleteUser(userId);
}

export async function getAllUsersAsAdmin() {
  await verifyAdmin();
  const supabase = getAdminClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });
  return data;
}
