import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export const PASS_HOURS = Number(process.env.UNLOCK_HOURS) || 24;
export const MIN_MS = Math.max(5, Number(process.env.UNLOCK_MIN_SECONDS) || 20) * 1000; // isse pehle code nahi dikhta (bypass rokne ke liye)
export const CODE_VALID_MS = 60 * 60 * 1000; // code 60 minute tak chalta hai

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // O,0,I,1,L jaise confusing akshar nahi

export function makeCode(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < 8; i++) s += ALPHABET[bytes[i] % ALPHABET.length];
  return `SU-${s.slice(0, 4)}-${s.slice(4)}`;
}

// User ka likha code (kuch bhi format me) -> "SU-XXXX-XXXX", galat ho to null
export function normalizeCode(input: string): string | null {
  const n = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^SU[A-Z0-9]{8}$/.test(n) ? `SU-${n.slice(2, 6)}-${n.slice(6)}` : null;
}

// Pass dena: pehle se isse lamba premium ho to kam nahi karte
export async function grantPass(userId: string) {
  const admin = createAdminClient();
  const until = new Date(Date.now() + PASS_HOURS * 3600 * 1000);
  const { data: cur } = await admin.from("premium_members").select("premium_until").eq("user_id", userId).maybeSingle();
  if (cur && new Date(cur.premium_until).getTime() >= until.getTime()) return;
  await admin.from("premium_members").upsert({ user_id: userId, premium_until: until.toISOString(), source: "ad" }, { onConflict: "user_id" });
}

// Token ek hi baar kharch hota hai: sirf wahi request jeet'ti hai jo used_at ko null se badalti hai. Phir pass milta hai.
export async function consumeAndGrant(tokenId: string, userId: string): Promise<boolean> {
  const admin = createAdminClient();
  const { data: won } = await admin.from("unlock_tokens").update({ used_at: new Date().toISOString() }).eq("id", tokenId).is("used_at", null).select("id");
  if (!won?.length) return false;
  await grantPass(userId);
  return true;
}
