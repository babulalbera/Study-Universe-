import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type ProviderRow = { id: string; name: string; api_url: string; api_key: string; enabled: boolean; sort_order: number };

// Chalu providers (API key ke saath). Sirf server par, kabhi browser ko nahi bhejna.
export async function getEnabledProviders(): Promise<ProviderRow[]> {
  try {
    const { data } = await createAdminClient().from("shortener_providers").select("*").eq("enabled", true).order("sort_order").order("created_at");
    return (data ?? []) as ProviderRow[];
  } catch {
    return []; // service key nahi hai to unlock band
  }
}

// Lock screen ke liye: sirf id aur naam
export async function getProviderChoices(): Promise<{ id: string; name: string }[]> {
  return (await getEnabledProviders()).map((p) => ({ id: p.id, name: p.name }));
}
