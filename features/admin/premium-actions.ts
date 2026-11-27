"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

const DAYS: Record<string, number> = { "30": 30, "90": 90, "180": 180, "365": 365 };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function back(kind: "ok" | "error", msg: string): never {
  redirect(`/admin/users?${kind}=${encodeURIComponent(msg)}`);
}

// Kisi user ko Premium dena / badhana / hatana. Sirf admin (server par jaanch).
export async function setPremium(formData: FormData) {
  const admin = await requireAdmin();
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "").trim();
  const plan = String(formData.get("plan") ?? "").trim();
  if (!UUID.test(id)) back("error", "User galat hai");

  if (plan === "off") {
    const { error } = await supabase.from("premium_members").delete().eq("user_id", id);
    if (error) back("error", `Premium hata nahi paya: ${error.message}`);
    await supabase.from("audit_logs").insert({ actor_id: admin.id, action: "premium_off", table_name: "premium_members", record_id: id, details: {} });
    revalidatePath("/admin/users");
    revalidatePath("/free-course");
    back("ok", "Premium hata diya ✓");
  }

  const days = DAYS[plan] ?? 0;
  if (plan !== "lifetime" && !days) back("error", "Plan galat hai");

  let until: Date;
  if (plan === "lifetime") {
    until = new Date("2099-12-31T23:59:59Z");
  } else {
    // Chalu premium ho to usi tareekh se aage badhta hai (renew), nahi to aaj se
    const { data: cur } = await supabase.from("premium_members").select("premium_until").eq("user_id", id).maybeSingle();
    const active = cur?.premium_until && new Date(cur.premium_until).getTime() > Date.now();
    const base = active ? new Date(cur!.premium_until) : new Date();
    until = new Date(base.getTime() + days * 86400000);
  }

  const { error } = await supabase
    .from("premium_members")
    .upsert({ user_id: id, premium_until: until.toISOString(), granted_by: admin.id, source: "admin" }, { onConflict: "user_id" });
  if (error) back("error", `Premium nahi diya ja saka: ${error.message}`);
  await supabase.from("audit_logs").insert({ actor_id: admin.id, action: "premium_set", table_name: "premium_members", record_id: id, details: { plan, until: until.toISOString() } });
  revalidatePath("/admin/users");
  revalidatePath("/free-course");
  back("ok", plan === "lifetime" ? "Lifetime Premium de diya ✓" : `Premium ${until.toLocaleDateString("hi-IN")} tak ho gaya ✓`);
}
