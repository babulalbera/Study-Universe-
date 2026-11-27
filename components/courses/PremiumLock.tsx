import Image from "next/image";
import GenerateButton from "@/components/courses/GenerateButton";
import LockGate from "@/components/courses/LockGate";
import RedeemButton from "@/components/courses/RedeemButton";
import { redeemCode } from "@/features/unlock/actions";
import type { SocialLinkData } from "@/features/home/data";
import type { Platform } from "@/features/platforms/data";

// Premium nahi: platforms ki list. Kisi par dabane se "Premium Verification" popup: Get Key -> ads -> key paste -> 24 ghante unlock.
export default function PremiumLock({ platforms, providers, socials, expiredOn, notice }: {
  platforms: Platform[]; providers: { id: string; name: string }[]; socials: SocialLinkData[];
  expiredOn: string | null; notice: { ok: boolean; text: string } | null;
}) {
  const pick = (re: RegExp) => socials.find((s) => re.test(`${s.key} ${s.name}`) && s.href && /^https?:/.test(s.href))?.href as string | undefined;
  const youtube = pick(/youtube/i);
  const telegram = pick(/telegram/i);
  const can = providers.length > 0;

  const card = (
    <div className="ph-vcard">
      <div className="ph-vin">
        <div className="ph-vlogo"><Image src="/images/logo.webp" alt="Study Universe" width={96} height={96} priority /></div>
        <h2 className="ph-vtitle">Premium Verification</h2>
        <p className="ph-vsub">Get Key dabao aur ads dekho. Wapas aate hi aap apne aap unlock ho jaoge, kuch copy-paste nahi karna (24 Hours Validity).</p>
        <ol className="ph-vsteps">
          <li><b>1</b> Get Key</li>
          <li><b>2</b> Ads dekho</li>
          <li><b>3</b> Auto unlock ✅</li>
        </ol>

        {can ? (
          <form action={redeemCode} className="ph-vform">
            {providers.map((p, i) => (
              <GenerateButton key={p.id} providerId={p.id} primary={i === 0} label={providers.length > 1 ? `🔑 Get Key (Server ${i + 1}: ${p.name})` : "🔑 Get Key"} />
            ))}
            <details className="ph-vman" open={!!notice && !notice.ok}>
              <summary>Auto unlock nahi hua? Key paste karo</summary>
              <input className="ph-vinput" name="code" placeholder="ENTER ACCESS KEY" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20} aria-label="Access key" />
              <RedeemButton />
            </details>
          </form>
        ) : (
          <p className="ph-vsub" style={{ marginTop: 22 }}>Unlock abhi available nahi hai. Thodi der baad try karo.</p>
        )}

        {youtube && <a className="ph-vyt" href={youtube} target="_blank" rel="noopener noreferrer">▶ Watch Tutorial On YouTube</a>}
        {telegram && <p className="ph-vhelp">Need a key? Join our <a href={telegram} target="_blank" rel="noopener noreferrer">Telegram</a></p>}
        {notice && <p className={`ph-vmsg ${notice.ok ? "ok" : "err"}`} role="status">{notice.ok ? "✅" : "⚠️"} {notice.text}</p>}
      </div>
    </div>
  );

  return (
    <section className="ph" aria-label="Free Course">
      <LockGate platforms={platforms} card={card} defaultOpen={!!notice} expiredOn={expiredOn} />
    </section>
  );
}
