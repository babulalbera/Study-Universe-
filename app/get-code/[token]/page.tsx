import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/ui/PageHeader";
import CodeWait from "@/components/courses/CodeWait";
import CopyCode from "@/components/courses/CopyCode";
import { getUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { CODE_VALID_MS, MIN_MS, consumeAndGrant } from "@/features/unlock/pass";
import "@/components/courses/platforms-hub.css";

export const metadata: Metadata = { title: "Verify", robots: { index: false, follow: false } };

type State = "key" | "fast" | "expired" | "invalid" | "used";

// Short link ke baad user yahin aata hai.
// Usi browser (usi Guest account) me ho to AUTO VERIFY: pass milta hai aur seedha Free Course khulta hai.
// Doosre browser me khule to key dikhti hai; wo key sirf asli account hi redeem kar sakta hai (redeemCode user_id check karta hai).
export default async function GetCodePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const user = await getUser();

  let state: State = "invalid";
  let code = "";
  let wait = 0;
  if (/^[A-Za-z0-9_-]{20,64}$/.test(token)) {
    const admin = createAdminClient();
    const { data: t } = await admin.from("unlock_tokens").select("id,user_id,code,created_at,used_at,shown_at").eq("token", token).maybeSingle();
    if (t && t.code) {
      const age = Date.now() - new Date(t.created_at).getTime();
      if (t.used_at) state = "used";
      else if (age > CODE_VALID_MS) state = "expired";
      else if (age < MIN_MS) { state = "fast"; wait = Math.ceil((MIN_MS - age) / 1000); } // seedha khola to wait, steps poore karne honge
      else if (user && t.user_id === user.id) {
        const ok = await consumeAndGrant(t.id, user.id); // AUTO VERIFY
        redirect(ok ? "/free-course?unlock=ok" : "/free-course?unlock=used");
      } else {
        state = "key";
        code = t.code as string;
        if (!t.shown_at) await admin.from("unlock_tokens").update({ shown_at: new Date().toISOString() }).eq("id", t.id);
      }
    }
  }

  const msg: Record<"expired" | "used" | "invalid", string> = {
    expired: "Ye link purana ho gaya. Free Course page par jaakar dobara verify karo.",
    used: "Ye link pehle hi use ho chuka hai.",
    invalid: "Ye link sahi nahi hai.",
  };
  const btn = { display: "block", textAlign: "center" } as const;

  return (
    <>
      <PageHeader title="🔓 Verify" subtitle="Free Course unlock" />
      <section className="ph">
        <div className="ph-hero"><div className="ph-hero-in ph-lock">
          {state === "fast" && (
            <>
              <div className="ph-crown" aria-hidden="true">⏳</div>
              <h2 className="ph-title">Verification ho raha hai...</h2>
              <p className="ph-sub">Short link ke saare steps poore karke aao. Bas kuch second me website apne aap unlock ho jayegi.</p>
              <CodeWait seconds={wait} />
            </>
          )}
          {state === "key" && (
            <>
              <div className="ph-crown" aria-hidden="true">🔑</div>
              <h2 className="ph-title">Apni key copy karo</h2>
              <p className="ph-sub">Ye key copy karke Free Course page par (usi browser me jahan se verify shuru kiya tha) daal do.</p>
              <CopyCode code={code} />
              <div className="ph-lock-cta">
                <Link className="ph-unlock" href="/free-course" style={btn}>Free Course par jao</Link>
              </div>
            </>
          )}
          {state !== "fast" && state !== "key" && (
            <>
              <div className="ph-crown" aria-hidden="true">⚠️</div>
              <h2 className="ph-title">Unlock nahi ho paya</h2>
              <p className="ph-sub">{msg[state]}</p>
              <div className="ph-lock-cta"><Link className="ph-unlock" href="/free-course" style={btn}>Free Course par jao</Link></div>
            </>
          )}
        </div></div>
      </section>
    </>
  );
}
