import Image from "next/image";
import GenerateButton from "@/components/courses/GenerateButton";
import PlatformsHub from "@/components/courses/PlatformsHub";
import RedeemButton from "@/components/courses/RedeemButton";
import { redeemCode } from "@/features/unlock/actions";
import type { SocialLinkData } from "@/features/home/data";
import type { HubPlatform } from "@/features/platforms/types";

// Premium nahi: platforms ki list. Kisi par dabane se "Premium Unlock" popup: Verify karo -> step complete karo -> website unlock (24 ghante).
export default function PremiumLock({ platforms, providers, socials, expiredOn, notice }: {
  platforms: HubPlatform[]; providers: { id: string; name: string }[]; socials: SocialLinkData[];
  expiredOn: string | null; notice: { ok: boolean; text: string } | null;
}) {
  const pick = (re: RegExp) => socials.find((s) => re.test(`${s.key} ${s.name}`) && s.href && /^https?:/.test(s.href))?.href as string | undefined;
  const youtube = pick(/youtube/i);
  const telegram = pick(/telegram/i);
  const can = providers.length > 0;
  const many = providers.length > 1;

  const card = (
    <div className="ph-vcard">
      <div className="ph-vin">
        <div className="ph-vlogo"><Image src="/images/logo.webp" alt="Study Universe" width={96} height={96} priority /></div>
        <h2 className="ph-vtitle">Premium Unlock</h2>
        <p className="ph-vsub">Mehnat aapki, saath hamara! Bas ek chhota sa verification poora karo, aur 24 ghante ke liye poori website bilkul free unlock ho jayegi.</p>
        <ol className="ph-vsteps">
          <li><b>1</b><span>Verify karo</span></li>
          <li><b>2</b><span>Step complete karo</span></li>
          <li><b>3</b><span>Website unlock</span></li>
        </ol>

        {can ? (
          <form action={redeemCode} className="ph-vform">
            {providers.map((p, i) => (
              <GenerateButton key={p.id} providerId={p.id} primary={i === 0} label={many ? `✅ Verify karo (Server ${i + 1})` : "✅ Verify karo"} />
            ))}
            {many && <p className="ph-vtip">Ek server na khule to doosra try karo.</p>}
            <details className="ph-vman" open={!!notice && !notice.ok}>
              <summary>Unlock nahi hua? Verification key yahan daalo</summary>
              <input className="ph-vinput" name="code" placeholder="Verification key daalo" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20} aria-label="Verification key" />
              <RedeemButton />
            </details>
          </form>
        ) : (
          <p className="ph-vsub" style={{ marginTop: 22 }}>Unlock abhi available nahi hai. Thodi der baad dobara koshish karo.</p>
        )}

        {youtube && <a className="ph-vyt" href={youtube} target="_blank" rel="noopener noreferrer">▶ Verify kaise karein? Video dekho</a>}
        {telegram && <p className="ph-vhelp">Koi dikkat? <a href={telegram} target="_blank" rel="noopener noreferrer">Telegram par humse poochho</a></p>}
        {notice && <p className={`ph-vmsg ${notice.ok ? "ok" : "err"}`} role="status">{notice.ok ? "✅" : "⚠️"} {notice.text}</p>}
      </div>
    </div>
  );

  const sub = expiredOn
    ? `Aapka pass ${expiredOn} ko khatam ho gaya. Koi bhi platform chuno aur dobara verify karke 24 ghante ke liye unlock karo.`
    : undefined;
  return <PlatformsHub platforms={platforms} locked lockCard={card} lockNotice={!!notice} lockSub={sub} />;
}
