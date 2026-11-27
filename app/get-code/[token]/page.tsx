import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/ui/PageHeader";
import CodeWait from "@/components/courses/CodeWait";
import CopyCode from "@/components/courses/CopyCode";
import { getUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { CODE_VALID_MS, MIN_MS } from "@/features/unlock/pass";
import "@/components/courses/platforms-hub.css";

export const metadata: Metadata = { title: "Aapka Code", robots: { index: false, follow: false } };

type State = "ok" | "fast" | "expired" | "invalid" | "used";

// Short link ke baad user yahin aata hai. Code sirf usi user ko, kam se kam MIN_MS ke baad dikhta hai.
export default async function GetCodePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/get-code/${token}`)}`);

  let state: State = "invalid";
  let code = "";
  let wait = 0;
  if (/^[A-Za-z0-9_-]{20,64}$/.test(token)) {
    const admin = createAdminClient();
    const { data: t } = await admin.from("unlock_tokens").select("id,user_id,code,created_at,used_at,shown_at").eq("token", token).maybeSingle();
    if (t && t.user_id === user.id && t.code) {
      const age = Date.now() - new Date(t.created_at).getTime();
      if (t.used_at) state = "used";
      else if (age > CODE_VALID_MS) state = "expired";
      else if (age < MIN_MS) { state = "fast"; wait = Math.ceil((MIN_MS - age) / 1000); }
      else {
        state = "ok";
        code = t.code as string;
        if (!t.shown_at) await admin.from("unlock_tokens").update({ shown_at: new Date().toISOString() }).eq("id", t.id);
      }
    }
  }

  const msg: Record<Exclude<State, "ok" | "fast">, string> = {
    expired: "Ye code purana ho gaya. Free Course page par jaakar naya code generate karo.",
    used: "Ye code pehle hi use ho chuka hai.",
    invalid: "Ye link sahi nahi hai ya aapke account ka nahi hai.",
  };

  return (
    <>
      <PageHeader title="🔑 Aapka Code" subtitle="Isse Free Course page par paste karo" />
      <section className="ph">
        <div className="ph-hero"><div className="ph-hero-in ph-lock">
          {state === "ok" && (
            <>
              <div className="ph-crown" aria-hidden="true">🎉</div>
              <h2 className="ph-title">Ye raha aapka code</h2>
              <p className="ph-sub">Ise copy karo, phir Free Course page par jaakar paste karke Unlock dabao.</p>
              <CopyCode code={code} />
              <div className="ph-lock-cta">
                <Link className="ph-unlock" href="/free-course" style={{ display: "block", textAlign: "center" }}>Free Course par jao →</Link>
              </div>
            </>
          )}
          {state === "fast" && (
            <>
              <div className="ph-crown" aria-hidden="true">⏳</div>
              <h2 className="ph-title">Thoda ruko</h2>
              <p className="ph-sub">Short link ke saare steps poore karke aao. Seedha ye page kholne se code nahi milta.</p>
              <CodeWait seconds={wait} />
            </>
          )}
          {state !== "ok" && state !== "fast" && (
            <>
              <div className="ph-crown" aria-hidden="true">⚠️</div>
              <h2 className="ph-title">Code nahi mila</h2>
              <p className="ph-sub">{msg[state]}</p>
              <div className="ph-lock-cta"><Link className="ph-unlock" href="/free-course" style={{ display: "block", textAlign: "center" }}>Free Course par jao</Link></div>
            </>
          )}
        </div></div>
      </section>
    </>
  );
}
