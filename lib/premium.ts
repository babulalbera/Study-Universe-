import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth";

export type PremiumStatus = { premium: boolean; until: string | null; lifetime: boolean; expired: boolean };
export const LIFETIME_YEAR = 2090; // 2099 tak = lifetime

// Asli jaanch database ka is_premium() karta hai (admin ya chalu premium). Kuch bhi gadbad ho to "premium nahi" maana jata hai.
export const getPremium = cache(async (): Promise<PremiumStatus> => {
  const none: PremiumStatus = { premium: false, until: null, lifetime: false, expired: false };
  const user = await getUser();
  if (!user) return none;
  const supabase = await createClient();
  const [ok, row] = await Promise.all([
    supabase.rpc("is_premium"),
    supabase.from("premium_members").select("premium_until").eq("user_id", user.id).maybeSingle(),
  ]);
  const premium = ok.data === true;
  const until = (row.data?.premium_until as string | undefined) ?? null;
  const d = until ? new Date(until) : null;
  return { premium, until, lifetime: !!d && d.getFullYear() >= LIFETIME_YEAR, expired: !!d && !premium && d.getTime() <= Date.now() };
});
