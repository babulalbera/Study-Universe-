"use client";
import "./auth-fixed.css";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as RPointerEvent } from "react";
import Link from "next/link";
import { oauthLogin } from "@/features/profile/actions";
import KrishnaBox from "./KrishnaBox";

/* ---------- small helper: button par ripple ---------- */
function ripple(e: RPointerEvent<HTMLButtonElement>) {
  const b = e.currentTarget;
  if (b.classList.contains("loading")) return;
  const r = b.getBoundingClientRect();
  const s = Math.max(r.width, r.height) / 2;
  const el = document.createElement("span");
  el.className = "ac-rip";
  el.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  b.appendChild(el);
  setTimeout(() => el.remove(), 750);
}

const GOOGLE = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.83z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
  </svg>
);

/* ================= MAIN =================
   Sirf "Continue with Google". Login/Signup tabs, Email-Password aur baaki social buttons hata diye.
   Layout har screen (mobile / tablet / desktop) par ek jaisa: ek hi column, ek hi card. */
export default function AuthCard({ next, notice, gate = false, admin = false }: { next?: string; notice?: string; gate?: boolean; admin?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);

  const doShake = useCallback(() => {
    const c = cardRef.current;
    if (!c) return;
    c.classList.remove("shake");
    void c.offsetWidth;
    c.classList.add("shake");
    setTimeout(() => c.classList.remove("shake"), 550);
  }, []);

  const onGoogle = async () => {
    if (busy) return;
    setBusy(true);
    setMsg("");
    try {
      const r = await oauthLogin("google", next ?? "/admin");
      if (r.url) { window.location.assign(r.url); return; }
      setBusy(false);
      setMsg(
        r.error?.startsWith("Ye login abhi chalu nahi hai")
          ? "Google login abhi chalu nahi hai. Thodi der baad dobara koshish karo."
          : r.error ?? "Google login shuru nahi ho paya. Dobara koshish karo."
      );
      doShake();
    } catch {
      setBusy(false);
      setMsg("Net ya server me dikkat aayi. Dobara koshish karo.");
      doShake();
    }
  };

  // Google se "Back" dabane par loading wapas band
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (e.persisted) setBusy(false); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);

  return (
    <div className="ac-wrap ac-fixed">
      <div className="ac-tilt">
        <div className="ac-card" ref={cardRef}>
          <h1 className="ac-sr">Study Universe — Admin Login</h1>

          {/* Krishna box */}
          <aside className="ac-story">
            <KrishnaBox />
          </aside>

          <div className="ac-formside">
            <div className="ac-head">
              <h2>{admin ? "Admin Login" : "अपने Account में जाओ।"}</h2>
              <p>{admin ? "Sirf Admin ke liye. Baaki visitors ko login ki zaroorat nahi hai." : "Wapas aao — aaj ka task wait kar raha hai."}</p>
            </div>

            <div className="ac-form">
              {notice && <div className={`ac-msg show ${gate ? "info" : "err2"}`} role={gate ? "status" : "alert"}>{notice}</div>}

              <div className="ac-social">
                <button type="button" className={`ac-sbtn g${busy ? " loading" : ""}`} disabled={busy} aria-busy={busy}
                  onPointerDown={ripple} onClick={onGoogle}>
                  <span className="ac-lbl">{GOOGLE}Continue with Google</span><span className="ac-spin" aria-hidden="true" />
                </button>
              </div>

              {msg && <div className="ac-msg show err2" role="alert">{msg}</div>}

              <p className="ac-alt">
                Continue karke aap <Link href="/terms" target="_blank" rel="noopener">Terms</Link> aur <Link href="/privacy" target="_blank" rel="noopener">Privacy</Link> se sahmat ho.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
