"use server";
import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { getPremium } from "@/lib/premium";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEnabledProviders } from "./providers";
import { shorten } from "./shortener";
import { CODE_VALID_MS, grantPass, makeCode, normalizeCode } from "./pass";

const WINDOW_MS = 25 * 60 * 1000;
const DAILY_CAP = 15;      // ek user din me itne hi code generate kar sakta hai
const MAX_FAILS = 6;       // 10 minute me itni galat koshish ke baad rok

function fail(code: string): never {
  redirect(`/free-course?unlock=${code}`);
}

// "Code generate karo": one-time token + code banta hai, aur token wale page ka short link khulta hai.
export async function startUnlock(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/free-course");
  if ((await getPremium()).premium) redirect("/free-course");

  const providers = await getEnabledProviders();
  if (!providers.length) fail("off");
  const wanted = String(formData.get("provider") ?? "");
  const provider = providers.find((p) => p.id === wanted) ?? providers[Math.floor(Math.random() * providers.length)];

  const admin = createAdminClient();
  const now = Date.now();
  // Isi provider ka adhoora link ho to wahi dobara
  const { data: pend } = await admin.from("unlock_tokens").select("short_url").eq("user_id", user.id).eq("provider", provider.id).is("used_at", null)
    .not("short_url", "is", null).gte("created_at", new Date(now - WINDOW_MS).toISOString()).order("created_at", { ascending: false }).limit(1);
  const reuse = pend?.[0]?.short_url as string | undefined;
  if (reuse) redirect(reuse);

  const { count } = await admin.from("unlock_tokens").select("id", { count: "exact", head: true }).eq("user_id", user.id)
    .gte("created_at", new Date(now - 86400000).toISOString());
  if ((count ?? 0) >= DAILY_CAP) fail("limit");

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  if (!host) fail("error");

  const token = randomBytes(24).toString("base64url");
  const code = makeCode(randomBytes(8));
  const short = await shorten(provider, `${proto}://${host}/get-code/${token}`);
  if (!short) fail("error");
  const { error } = await admin.from("unlock_tokens").insert({ user_id: user.id, token, code, provider: provider.id, short_url: short });
  if (error) fail("error");
  redirect(short);
}

// Website me code paste karke "Unlock karo": code isi user ka, ek baar ka, 60 minute ke andar aur reveal page dekha hua hona chahiye.
export async function redeemCode(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/login?next=/free-course");
  if ((await getPremium()).premium) redirect("/free-course");

  const admin = createAdminClient();
  const { count: fails } = await admin.from("unlock_attempts").select("id", { count: "exact", head: true }).eq("user_id", user.id)
    .gte("created_at", new Date(Date.now() - 10 * 60 * 1000).toISOString());
  if ((fails ?? 0) >= MAX_FAILS) fail("slow");

  const raw = String(formData.get("code") ?? "").trim();
  if (!raw) fail("empty"); // khaali box: galat koshish nahi gini jati
  const code = normalizeCode(raw);
  const { data: t } = code
    ? await admin.from("unlock_tokens").select("id,created_at,used_at,shown_at").eq("user_id", user.id).eq("code", code).maybeSingle()
    : { data: null };
  if (!t || !t.shown_at) {
    await admin.from("unlock_attempts").insert({ user_id: user.id });
    fail("badcode");
  }
  if (t.used_at) fail("used");
  if (Date.now() - new Date(t.created_at).getTime() > CODE_VALID_MS) fail("expired");

  // Ek hi baar: sirf wahi request jeet'ti hai jo used_at ko null se badalti hai
  const { data: won } = await admin.from("unlock_tokens").update({ used_at: new Date().toISOString() }).eq("id", t.id).is("used_at", null).select("id");
  if (!won?.length) fail("used");
  await grantPass(user.id);
  redirect("/free-course?unlock=ok");
}
