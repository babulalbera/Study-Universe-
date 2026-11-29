"use client";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/courses/PlatformsHub";
import type { Platform } from "@/features/platforms/data";

// Premium nahi: platforms ki list dikhti hai. Kisi par bhi dabao to "Premium Verification" popup khulta hai.
export default function LockGate({ platforms, card, defaultOpen, expiredOn }: {
  platforms: Platform[]; card: ReactNode; defaultOpen: boolean; expiredOn: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const dialog = useRef<HTMLDivElement>(null);

  // Short link doosre tab me khula ho aur wahan unlock ho gaya ho, to is tab par wapas aate hi page refresh
  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === "visible") router.refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);

  // Galat/sahi key ke baad page wapas aata hai: popup apne aap khula rahe taaki message dikhe
  useEffect(() => { if (defaultOpen) setOpen(true); }, [defaultOpen]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    dialog.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener.current?.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function show(e: MouseEvent<HTMLElement>) {
    opener.current = e.currentTarget;
    setOpen(true);
  }
  function close() {
    setOpen(false);
    if (defaultOpen) router.replace("/free-course", { scroll: false }); // purana message hata do
  }

  return (
    <>
      <div className="ph-hero">
        <div className="ph-hero-in ph-lock">
          <div className="ph-crown" aria-hidden="true">👑</div>
          <h2 className="ph-title">Free Course Platforms</h2>
          <p className="ph-sub">
            {expiredOn
              ? `Aapka pass ${expiredOn} ko khatam ho gaya. Koi bhi platform chuno aur dobara verify karke unlock karo.`
              : "Apna pasandida platform chuno. Ek chhota sa verification poora karo aur 24 ghante ke liye saari links unlock karo."}
          </p>
          <div className="ph-stats">
            <div><b>{platforms.length}</b><small>Platforms</small></div>
            <div><b>24h</b><small>Free Pass</small></div>
            <div><b>100%</b><small>Free</small></div>
          </div>
          <div className="ph-lock-cta">
            <button type="button" className="ph-unlock" onClick={show}>🔓 24 ghante ke liye Free Unlock</button>
          </div>
        </div>
      </div>

      <h3 className="ph-h3">Platform chuno ({platforms.length})</h3>
      <div className="ph-lock-grid">
        {platforms.map((p) => (
          <button key={p.id} type="button" className="ph-lcard" onClick={show} aria-label={`${p.name}: unlock karne ke liye dabao`}>
            <Logo p={p} size={56} />
            <span>{p.name}</span>
          </button>
        ))}
      </div>

      {open && createPortal(
        <div className="ph-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className="ph ph-modal-in" role="dialog" aria-modal="true" aria-label="Premium verification" tabIndex={-1} ref={dialog}>
            <button type="button" className="ph-mclose" onClick={close} aria-label="Band karo">✕</button>
            {card}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
