import Link from "next/link";
import { Logo } from "@/components/courses/PlatformsHub";
import type { Platform } from "@/features/platforms/data";
import type { SocialLinkData } from "@/features/home/data";

// Premium nahi hone par dikhne wali screen: kya milega (sirf naam/logo), aur Premium kaise len.
export default function PremiumLock({ platforms, socials, expiredOn }: { platforms: Platform[]; socials: SocialLinkData[]; expiredOn: string | null }) {
  const contact = socials.filter((s) => s.href && /^https?:/.test(s.href)).slice(0, 3);
  return (
    <section className="ph" aria-label="Premium zaroori hai">
      <div className="ph-hero">
        <div className="ph-hero-in ph-lock">
          <div className="ph-crown" aria-hidden="true">👑</div>
          <h2 className="ph-title">Premium Members ke liye</h2>
          <p className="ph-sub">
            {expiredOn
              ? `Aapka Premium ${expiredOn} ko khatam ho gaya. Dobara chalu karne ke liye hamse sampark karo.`
              : "Free Course ke saare platforms aur unki saari links sirf Premium members dekh sakte hain."}
          </p>
          <ul className="ph-perks">
            <li>✅ {platforms.length} platforms ek hi jagah</li>
            <li>✅ Har platform ki saari links, direct open</li>
            <li>✅ Search, pin aur copy, sab kuch</li>
          </ul>
          <div className="ph-lock-cta">
            {contact.map((s) => (
              <a key={s.key} className="ph-go" href={s.href as string} target="_blank" rel="noopener noreferrer">{s.name} par Premium lo</a>
            ))}
            <Link className="ph-btn" href="/">← Home</Link>
          </div>
        </div>
      </div>
      <h3 className="ph-h3">Andar kya milega</h3>
      <div className="ph-lock-grid" aria-hidden="true">
        {platforms.map((p) => (
          <div key={p.id} className="ph-lcard"><Logo p={p} size={54} /><span>{p.name}</span></div>
        ))}
      </div>
    </section>
  );
}
