import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import PlatformsHub from "@/components/courses/PlatformsHub";
import PremiumLock from "@/components/courses/PremiumLock";
import PremiumTimer from "@/components/courses/PremiumTimer";
import { getPlatforms, getPlatformTeasers } from "@/features/platforms/queries";
import { getHomeSocials } from "@/features/home/queries";
import { getProviderChoices } from "@/features/unlock/providers";
import { getPremium } from "@/lib/premium";

export const metadata: Metadata = { title: "Free Course" };

const fmt = (iso: string) => new Date(iso).toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" });
const NOTICES: Record<string, { ok: boolean; text: string }> = {
  ok: { ok: true, text: "Badhai ho! Verification poora hua. Ab 24 ghante ke liye website unlock hai." },
  empty: { ok: false, text: "Pehle verification key daalo, ya \"Verify karo\" dabao." },
  badcode: { ok: false, text: "Ye key sahi nahi hai. Dhyan se dobara daalo, ya phir se verify karo." },
  expired: { ok: false, text: "Ye verification purana ho gaya (60 minute). Dobara verify karo." },
  used: { ok: false, text: "Ye verification pehle hi use ho chuka hai. Dobara verify karo." },
  slow: { ok: false, text: "Bahut zyada galat koshish ho gayi. 10 minute baad dobara try karo." },
  limit: { ok: false, text: "Aaj ke liye verification ki limit poori ho gayi. Kal dobara aana." },
  error: { ok: false, text: "Verification link nahi ban paya. Thodi der baad dobara koshish karo." },
  off: { ok: false, text: "Unlock abhi available nahi hai. Thodi der baad dobara koshish karo." },
};

export default async function FreeCoursePage({ searchParams }: { searchParams: Promise<{ unlock?: string }> }) {
  const { unlock } = await searchParams;
  const notice = unlock ? NOTICES[unlock] ?? null : null;
  const status = await getPremium();

  // Premium nahi: links kabhi load hi nahi hoti (database bhi rok deta hai). Sirf lock screen + platforms ka preview.
  if (!status.premium) {
    const [teasers, providers, socials] = await Promise.all([getPlatformTeasers(), getProviderChoices(), getHomeSocials()]);
    return (
      <>
        <PageHeader title="🎓 Free Course" subtitle="Aapki mehnat ke liye: 24 ghante ka Premium pass bilkul free" />
        <PremiumLock platforms={teasers} providers={providers} socials={socials} expiredOn={status.expired && status.until ? fmt(status.until) : null} notice={notice} />
      </>
    );
  }

  const platforms = await getPlatforms();
  const sub = status.lifetime ? "👑 Premium: Lifetime" : status.until ? `👑 Premium ${fmt(status.until)} tak` : "👑 Admin access";
  return (
    <>
      <PageHeader title="🎓 Free Course" subtitle={sub} />
      {notice?.ok && <div className="ph-note ok" role="status">{notice.text}</div>}
      {status.until && !status.lifetime && <PremiumTimer until={status.until} />}
      <PlatformsHub platforms={platforms} />
    </>
  );
}
