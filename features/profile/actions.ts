"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

// Email/Password, OTP, Signup sab hata diya gaya hai. Visitors ko apne aap Guest account milta hai (middleware me).
// Yahan sirf Admin ka Google login aur logout bacha hai.

const NOT_CONFIGURED = "Supabase abhi set nahi hai. .env.local mein Keys daalo.";
// Sirf apni site ka /admin wala raasta (open-redirect se bachav)
const safeNext = (n: string) => (n.startsWith("/admin") && !n.startsWith("//") && !n.includes("\\") ? n : "/admin");

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// ===== ADMIN GOOGLE LOGIN =====
// Jo providers Supabase me ON hain unki list Vercel env NEXT_PUBLIC_OAUTH_PROVIDERS me rakho (jaise "google").
// Ye server action sirf Supabase se login ka URL banata hai; browser use khol deta hai; wapas /auth/callback aata hai.
export async function oauthLogin(provider: string, nextRaw: string): Promise<{ url?: string; error?: string }> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED };
  const on = (process.env.NEXT_PUBLIC_OAUTH_PROVIDERS ?? "").toLowerCase().split(",").map((x) => x.trim()).filter(Boolean);
  if (provider !== "google" || !on.includes("google")) return { error: "Ye login abhi chalu nahi hai." };
  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("host")}`;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext(nextRaw))}`,
      skipBrowserRedirect: true,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) return { error: error ? `Dikkat aayi: ${error.message}` : "Login shuru nahi ho paya. Dobara koshish karo." };
  return { url: data.url };
}
