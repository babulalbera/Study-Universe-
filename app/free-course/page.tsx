import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import PlatformsHub from "@/components/courses/PlatformsHub";
import PremiumLock from "@/components/courses/PremiumLock";
import { getPlatforms, getPlatformTeasers } from "@/features/platforms/queries";
import { getHomeSocials } from "@/features/home/queries";
import { getPremium } from "@/lib/premium";

export const metadata: Metadata = { title: "Free Course" };

const fmt = (iso: string) => new Date(iso).toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" });

export default async function FreeCoursePage() {
  const status = await getPremium();

  // Premium nahi: links kabhi load hi nahi hoti (database bhi rok deta hai). Sirf lock screen + preview.
  if (!status.premium) {
    const [teasers, socials] = await Promise.all([getPlatformTeasers(), getHomeSocials()]);
    return (
      <>
        <PageHeader title="🎓 Free Course" subtitle="Sirf Premium members ke liye" />
        <PremiumLock platforms={teasers} socials={socials} expiredOn={status.expired && status.until ? fmt(status.until) : null} />
      </>
    );
  }

  const platforms = await getPlatforms();
  const sub = status.lifetime ? "👑 Premium: Lifetime" : status.until ? `👑 Premium ${fmt(status.until)} tak` : "👑 Admin access";
  return (
    <>
      <PageHeader title="🎓 Free Course" subtitle={sub} />
      <PlatformsHub platforms={platforms} />
    </>
  );
}
