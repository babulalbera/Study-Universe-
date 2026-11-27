import Link from "next/link";
import { Logo } from "@/components/courses/PlatformsHub";
import GenerateButton from "@/components/courses/GenerateButton";
import RedeemButton from "@/components/courses/RedeemButton";
import { redeemCode, startUnlock } from "@/features/unlock/actions";
import type { Platform } from "@/features/platforms/data";

// Premium nahi hone par: Code generate karo -> ad dekho -> code paste karo -> 24 ghante Premium.
export default function PremiumLock({ platforms, providers, expiredOn, notice }: {
  platforms: Platform[]; providers: { id: string; name: string }[]; expiredOn: string | null; notice: { ok: boolean; text: string } | null;
}) {
  const can = providers.length > 0;
  return (
    <section className="ph" aria-label="Premium zaroori hai">
      {notice && <div className={`ph-note ${notice.ok ? "ok" : "err"}`} role="status">{notice.text}</div>}
      <div className="ph-hero">
        <div className="ph-hero-in ph-lock">
          <div className="ph-crown" aria-hidden="true">👑</div>
          <h2 className="ph-title">Premium Members ke liye</h2>
          <p className="ph-sub">
            {expiredOn ? `Aapka pass ${expiredOn} ko khatam ho gaya. Naya code generate karke dobara 24 ghante unlock karo.` : "Free Course dekhne ke liye Premium chahiye. Code generate karke 24 ghante ka pass bilkul free milta hai."}
          </p>
          <ol className="ph-steps">
            <li><b>1</b> Neeche &quot;Code generate karo&quot; dabao</li>
            <li><b>2</b> Short link me ad dekho, aakhir me aapka CODE dikhega</li>
            <li><b>3</b> Code copy karo aur yahin paste karke Unlock dabao</li>
          </ol>

          {can ? (
            <>
              <form action={startUnlock} className="ph-lock-cta">
                {providers.map((p, i) => (
                  <GenerateButton key={p.id} providerId={p.id} label={providers.length > 1 ? `🔑 Code generate karo (Server ${i + 1}: ${p.name})` : "🔑 Code generate karo"} />
                ))}
              </form>
              <p className="ph-or">Code mil gaya? Yahan paste karo</p>
              <form action={redeemCode} className="ph-codeform">
                <input name="code" placeholder="SU-XXXX-XXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20} required aria-label="Aapka code" />
                <RedeemButton />
              </form>
            </>
          ) : (
            <p className="ph-sub" style={{ marginTop: 18 }}>Unlock abhi available nahi hai. Thodi der baad try karo.</p>
          )}
          <div className="ph-lock-cta"><Link className="ph-btn" href="/">← Home</Link></div>
        </div>
      </div>
      <h3 className="ph-h3">Andar kya milega ({platforms.length} platforms)</h3>
      <div className="ph-lock-grid">
        {platforms.map((p) => (
          <div key={p.id} className="ph-lcard"><Logo p={p} size={56} /><span>{p.name}</span></div>
        ))}
      </div>
    </section>
  );
}
