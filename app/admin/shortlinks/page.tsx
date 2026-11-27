import AdminHeader from "@/components/admin/AdminHeader";
import Flash from "@/components/admin/Flash";
import Field from "@/components/admin/Field";
import DeleteButton from "@/components/admin/DeleteButton";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { saveProvider, deleteProvider, testProvider } from "@/features/admin/shortlink-actions";
import type { ProviderRow } from "@/features/unlock/providers";

type SP = Promise<{ ok?: string; error?: string }>;
const mask = (k: string) => `••••${k.slice(-4)}`;

function ProviderFields({ p }: { p?: ProviderRow }) {
  return (
    <div className="grid gap-3">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Field label="नाम (user को दिखेगा, जैसे AroLinks)" name="name" defaultValue={p?.name} required />
      <Field label="API URL (https://...)" name="api_url" defaultValue={p?.api_url} required placeholder="https://arolinks.com/api" />
      <Field label={p ? `API Key / Token (अभी: ${mask(p.api_key)}). बदलना हो तभी लिखो` : "API Key / Token"} name="api_key" type="password" required={!p} />
      <Field label="क्रम (छोटा नंबर पहले)" name="sort_order" type="number" defaultValue={p?.sort_order ?? 0} />
      <label className="adm-chk"><input type="checkbox" name="enabled" defaultChecked={p ? p.enabled : true} /> चालू रखो (users को दिखे)</label>
      <button type="submit" className="pbtn pbtn-gold">Save करो</button>
    </div>
  );
}

export default async function AdminShortlinksPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const { ok, error } = await searchParams;
  let rows: ProviderRow[] = [];
  let missingKey = false;
  try {
    const { data } = await createAdminClient().from("shortener_providers").select("*").order("sort_order").order("created_at");
    rows = (data ?? []) as ProviderRow[];
  } catch {
    missingKey = true;
  }

  return (
    <>
      <AdminHeader title="🔗 Short Links (Code Unlock)" subtitle="AroLinks, GPLinks, VPLink जैसे providers जोड़ो" />
      <Flash ok={ok} error={error} />
      {missingKey && <p className="su-muted">Vercel में <code>SUPABASE_SERVICE_ROLE_KEY</code> नहीं मिली, इसके बिना ये पेज और Unlock नहीं चलेंगे।</p>}
      <p className="su-muted">
        Free Course पर user &quot;Code generate&quot; दबाता है → यहाँ जोड़े provider का short link खुलता है → ads के बाद code दिखता है → user code paste करके 24 घंटे का Premium पाता है।
        एक से ज़्यादा provider जोड़ोगे तो user को हर एक का button दिखेगा।
      </p>

      <details className="adm-d" open={rows.length === 0}>
        <summary>➕ नया Provider जोड़ो</summary>
        <p className="su-muted">API URL अपने dashboard के Developers API पेज से लो। आम तौर पर: AroLinks <code>https://arolinks.com/api</code>, GPLinks <code>https://gplinks.in/api</code>, VPLink <code>https://vplink.in/api</code>।</p>
        <form action={saveProvider}><ProviderFields /></form>
      </details>

      {rows.map((p) => (
        <details key={p.id} className="adm-d">
          <summary>
            <span>{p.name}</span>
            <span className={`adm-tag ${p.enabled ? "" : "off"}`}>{p.enabled ? "चालू" : "बंद"}</span>
          </summary>
          <form action={saveProvider}><ProviderFields p={p} /></form>
          <form action={testProvider} style={{ marginTop: 10 }}>
            <input type="hidden" name="id" value={p.id} />
            <button type="submit" className="pbtn pbtn-ghost">🧪 Test करो (short link बनाकर देखो)</button>
          </form>
          <form action={deleteProvider} style={{ marginTop: 10 }}>
            <input type="hidden" name="id" value={p.id} />
            <DeleteButton label="Provider हटाओ" />
          </form>
        </details>
      ))}
    </>
  );
}
