import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { isAdminRole } from "@/lib/permissions";
import type { Profile } from "@/types/database";

// "user" ab zyadatar Guest hota hai (Supabase anonymous user). Asli (Google) login sirf Admin ke liye hai.
export const getUser = cache(async () => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
});

export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return (data as Profile | null) ?? null;
});

// Guest ya asli user, koi bhi chalega. Session na ho (bot / cookie band) to Home par bhej dete hain.
export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/");
  return user;
}

// Admin ki jaanch SERVER par, database ke role se (frontend par bharosa nahi). Guest kabhi admin nahi ho sakta.
export async function requireAdmin() {
  const user = await getUser();
  if (!user || user.is_anonymous) notFound();
  const profile = await getProfile();
  if (!profile || !isAdminRole(profile.role)) notFound();
  return profile;
}
