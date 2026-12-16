"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { SocialLinkData } from "@/features/home/data";
import "./community-gate.css";

// "Join Our Community" popup tab aata hai jab user website ka koi bhi feature use kare
// (Home ko chhodkar koi bhi page: courses, books, mock tests, tasks ...). Home par popup nahi aata.
// YouTube + Telegram dono ho jaye to Continue se band, aur uske baad kabhi dobara nahi aata.
// YouTube link yahin set hai (neeche YT_URL). Telegram link Admin panel ke social_links se aata hai (key: tg).
// NOTE: ye bharose par chalta hai — link khulte hi "done" maan lete hain. Asli join/subscribe ki jaanch nahi hoti.
// Blink fix: popup khulte hi peeche ka pura page (aurora, kan, grain) chhupa dete hain (html.gt-open),
// kyunki wahi bhaari animations mobile par popup ko jhapkaati thi.

const YT_URL = "https://youtube.com/@tejalwarrior?si=zylX-EjorxYRwdmu&sub_confirmation=1";

const STORE = "su-gate-v1";
type Key = "yt" | "tg";
type Done = Record<Key, boolean>;
const NONE: Done = { yt: false, tg: false };

// In pages par popup nahi aata: Home, login, admin, legal. Baaki har page ek "feature" maana jata hai.
const EXEMPT = ["/admin", "/admin-login", "/login", "/signup", "/auth", "/forgot-password", "/reset-password", "/privacy", "/terms", "/about", "/contact"];
const exemptPath = (p: string) => p === "/" || EXEMPT.some((s) => p === s || p.startsWith(s + "/"));

const load = (): Done => {
  try {
    const o = JSON.parse(localStorage.getItem(STORE) || "{}");
    return { yt: o.yt === true, tg: o.tg === true };
  } catch {
    return NONE;
  }
};
const save = (d: Done) => {
  try { localStorage.setItem(STORE, JSON.stringify(d)); } catch { /* private mode */ }
};

const svg = (children: ReactNode, size = 24) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

const I = {
  yt: <><rect x="2.5" y="5" width="19" height="14" rx="4" /><path d="M10 9.5v5l4.5-2.5z" /></>,
  tg: <><path d="M21 3L3 10.2l6 2.4 2.4 6.6 3.2-4.3 4.6 3.4L21 3z" /><path d="M9 12.6L21 3" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 018 0v3" /></>,
  open: <><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 017.6-1.7" /></>,
  out: <path d="M7 17L17 7M9 7h8v8" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

const CHANNELS: { key: Key; title: string; desc: string; cta: string; ctaDone: string; icon: ReactNode; match: (l: SocialLinkData) => boolean }[] = [
  { key: "yt", title: "YouTube Channel", desc: "Free Lectures • Exam Updates • Classes", cta: "Subscribe now", ctaDone: "Subscribed", icon: I.yt, match: (l) => l.key === "yt" || /youtube/i.test(l.name) },
  { key: "tg", title: "Telegram Channel", desc: "PDFs • Notes • Mock Tests • Study Material", cta: "Join Telegram", ctaDone: "Joined", icon: I.tg, match: (l) => l.key === "tg" || /telegram/i.test(l.name) },
];

export default function CommunityGate({ links }: { links: SocialLinkData[] }) {
  const path = usePathname() || "/";
  const [done, setDone] = useState<Done>(NONE);
  const [ready, setReady] = useState(false);
  const [bot, setBot] = useState(false);
  const [hold, setHold] = useState(false); // popup dikhne ke baad Continue dabane tak khula rakhta hai
  const [closing, setClosing] = useState(false);
  const [note, setNote] = useState("");
  const box = useRef<HTMLDivElement>(null);

  // Phone/browser ki saved halat padho (search bots ko popup nahi dikhate)
  useEffect(() => {
    setDone(load());
    setBot(/bot|crawl|spider|slurp|lighthouse|pagespeed/i.test(navigator.userAgent));
    setReady(true);
  }, []);

  const unlocked = done.yt && done.tg;
  // Feature page par hain aur dono channel baaki hain -> popup. Unlock ke baad Continue tak khula rahta hai.
  const eligible = ready && !bot && !exemptPath(path);
  const show = eligible && (!unlocked || hold);

  useEffect(() => {
    if (eligible && !unlocked) setHold(true);
    else if (!eligible && unlocked) setHold(false);
  }, [eligible, unlocked]);

  // Popup khula ho to peeche ka page chhup jaye aur scroll na ho (CSS: html.gt-open)
  useEffect(() => {
    if (!show) return;
    const root = document.documentElement;
    root.classList.add("gt-open");
    box.current?.focus({ preventScroll: true });
    return () => root.classList.remove("gt-open");
  }, [show]);

  const close = () => {
    document.documentElement.classList.remove("gt-open");
    setClosing(true);
    window.setTimeout(() => { setHold(false); setClosing(false); }, 220);
  };

  const mark = (k: Key, href: string | null) => (e: MouseEvent) => {
    if (!href) { e.preventDefault(); setNote("Is channel ka link abhi set nahi hai"); return; }
    const n = { ...done, [k]: true };
    setDone(n);
    save(n);
    setNote("");
  };

  // Tab dabane par focus popup ke andar hi ghoomta rahe
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const f = box.current?.querySelectorAll<HTMLElement>("a[href],button");
    if (!f || !f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    const cur = document.activeElement;
    if (e.shiftKey && (cur === first || cur === box.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus(); }
  };

  if (!show) return null;

  return (
    <div className={`gt-ov${closing ? " is-out" : ""}`} onKeyDown={onKey}>
      <div ref={box} className="gt" role="dialog" aria-modal="true" aria-labelledby="gt-h" tabIndex={-1}>
        <div className="gt-in">
          <div className="gt-av" aria-hidden="true">
            <Image className="gt-pic" src="/images/krishna.webp" alt="" width={360} height={480} sizes="96px" priority />
          </div>
          <p className="gt-brand">Study Universe</p>
          <div id="gt-h" className="gt-h" role="heading" aria-level={2}>Join Our Community</div>
          <p className="gt-sub" lang="hi">अपनी तैयारी को अगले स्तर पर ले जाएं।</p>

          {CHANNELS.map((c) => {
            const href = c.key === "yt" ? YT_URL : links.find(c.match)?.href ?? null;
            const ok = done[c.key];
            return (
              <div key={c.key} className={`gt-card gt-${c.key}${ok ? " is-done" : ""}`}>
                <div className="gt-row">
                  <span className="gt-ic">{svg(c.icon, 22)}</span>
                  <div className="gt-t" role="heading" aria-level={3}>{c.title}</div>
                  <span className={ok ? "gt-pill gt-pill-ok" : "gt-pill"}>{ok ? "✓ Done" : "Free"}</span>
                </div>
                <p className="gt-d">{c.desc}</p>
                <a className="gt-btn" href={href ?? "#"} target="_blank" rel="noopener noreferrer" onClick={mark(c.key, href)}>
                  <span>{ok ? c.ctaDone : c.cta}</span>
                  <span className="gt-chip">{svg(ok ? I.check : I.out, 15)}</span>
                </a>
              </div>
            );
          })}

          <div className={`gt-lock${unlocked ? " is-open" : ""}`} role="status" aria-live="polite">
            <span className="gt-lk">{svg(unlocked ? I.open : I.lock, 22)}</span>
            <div className="gt-lm">
              <div className="gt-lt" role="heading" aria-level={3}>{unlocked ? "Study Universe Unlocked" : "Unlock Study Universe"}</div>
              <p className="gt-ld" lang="hi">{unlocked ? "बहुत बढ़िया! अब आप आगे बढ़ सकते हैं।" : "दोनों चैनल जॉइन करने के बाद आगे बढ़ें।"}</p>
              {note && !unlocked ? <p className="gt-note">{note}</p> : null}
            </div>
            {unlocked ? <button type="button" className="gt-go" onClick={close}>Continue</button> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
