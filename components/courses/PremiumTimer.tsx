"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Pass ka live countdown. Khatam hote hi page refresh hota hai aur lock screen aa jati hai.
export default function PremiumTimer({ until }: { until: string }) {
  const router = useRouter();
  const end = new Date(until).getTime();
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => { const l = end - Date.now(); setLeft(l); if (l <= 0) router.refresh(); };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [end, router]);
  if (left === null || left <= 0 || left > 48 * 3600 * 1000) return null;
  const s = Math.floor(left / 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return <div className="ph-timer" role="timer">⏳ Premium khatam hone me: <b>{p(Math.floor(s / 3600))}:{p(Math.floor((s % 3600) / 60))}:{p(s % 60)}</b></div>;
}
