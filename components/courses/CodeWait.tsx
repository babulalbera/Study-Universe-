"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Kam se kam wait poora hote hi page khud refresh hota hai aur code dikh jata hai
export default function CodeWait({ seconds }: { seconds: number }) {
  const router = useRouter();
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const id = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { if (left <= 0) router.refresh(); }, [left, router]);
  return <div className="ph-timer" role="timer">⏳ {Math.max(0, left)} second me unlock ho jayega...</div>;
}
