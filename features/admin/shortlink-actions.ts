"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { shorten } from "@/features/unlock/shortener";

const P = "/admin/shortlinks";
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => { const v = Number(s(f, k)); return Number.isFinite(v) ? Math.trunc(v) : 0; };
const httpsUrl = (u: string) => { try { return new URL(u).protocol === "https:"; } catch { return false; } };

function back(kind: "ok" | "error", msg: string): never {
  redirect(`${P}?${kind}=${encodeURIComponent(msg)}`);
}
async function audit(actorId: string, action: string, id: string | null, details: Record<string, unknown>) {
  const supabase = await createClient();
  await supabase.from("audit_logs").insert({ actor_id: actorId, action, table_name: "shortener_providers", record_id: id, details });
}

// Provider (AroLinks / GPLinks / VPLink...) jodna ya badalna. API key blank chhodo to purani rehti hai.
export async function saveProvider(formData: FormData) {
  const admin = await requireAdmin();
  const id = s(formData, "id");
  const name = s(formData, "name");
  const apiUrl = s(formData, "api_url");
  const key = s(formData, "api_key");
  if (name.length < 2) back("error", "Naam kam se kam 2 akshar ka ho");
  if (!httpsUrl(apiUrl)) back("error", "API URL https:// se shuru hona chahiye (jaise https://arolinks.com/api)");
  if (!id && key.length < 8) back("error", "API key (token) likho");
  if (key && key.length < 8) back("error", "API key bahut chhoti hai");

  const row: Record<string, unknown> = { name: name.slice(0, 40), api_url: apiUrl, enabled: formData.get("enabled") === "on", sort_order: num(formData, "sort_order") };
  if (key) row.api_key = key;
  const db = createAdminClient();
  const { error } = id ? await db.from("shortener_providers").update(row).eq("id", id) : await db.from("shortener_providers").insert({ ...row, api_key: key });
  if (error) back("error", `Save nahi hua: ${error.message}`);
  await audit(admin.id, id ? "update" : "create", id || null, { name });
  revalidatePath(P);
  revalidatePath("/free-course");
  back("ok", id ? "Provider save ho gaya ✓" : "Naya provider jud gaya ✓ Ab 'Test karo' dabakar check karo");
}

export async function deleteProvider(formData: FormData) {
  const admin = await requireAdmin();
  const id = s(formData, "id");
  const { error } = await createAdminClient().from("shortener_providers").delete().eq("id", id);
  if (error) back("error", "Hata nahi paya");
  await audit(admin.id, "delete", id, {});
  revalidatePath(P);
  revalidatePath("/free-course");
  back("ok", "Provider hata diya ✓");
}

// Ek test short link banakar dekho ki API aur key sahi hain
export async function testProvider(formData: FormData) {
  await requireAdmin();
  const id = s(formData, "id");
  const { data: p } = await createAdminClient().from("shortener_providers").select("api_url,api_key").eq("id", id).maybeSingle();
  if (!p) back("error", "Provider nahi mila");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto") ?? "https";
  const short = await shorten(p, `${proto}://${host}/free-course`);
  if (!short) back("error", "Short link nahi bana. API URL aur key check karo (AroLinks/GPLinks dashboard ke Developers API page se).");
  back("ok", `✓ Chal raha hai! Test link: ${short}`);
}
