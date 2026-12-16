"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { SocialLinkData } from "@/features/home/data";
import KrishnaBox from "@/components/auth/KrishnaBox";
import "@/components/auth/auth-fixed.css";
import "./community-gate.css";

// "Join Our Community" popup: ab Login card jaisa design (upar Krishna shloka, neeche YouTube + Telegram).
// Ye popup har 24 GHANTE me ek baar aata hai: dono channel dabane ke baad (Continue) agle 24 ghante nahi aata, phir dobara aata hai.
// Popup tab aata hai jab user website ka koi bhi feature page khole (Home ko chhodkar). Home par popup nahi aata.
// YouTube link yahin set hai (neeche YT_URL). Telegram link Admin panel ke social_links se aata hai (key: tg).
// NOTE: ye bharose par chalta hai — link khulte hi "done" maan lete hain. Asli join/subscribe ki jaanch nahi hoti.
// Blink fix: popup khulte hi peeche ka pura page (aurora, kan, grain) chhupa dete hain (html.gt-open),
// kyunki wahi bhaari animations mobile par popup ko jhapkaati thi.

const YT_URL = "https://youtube.com/@tejalwarrior?si=zylX-EjorxYRwdmu&sub_confirmation=1";

const STORE = "su-gate-v2"; // v2: naya timer wala system (sabko ek baar dobara popup dikhega)
const DAY_MS = 24 * 60 * 60 * 1000; // popup kitne ghante baad dobara aaye
type Key = "yt" | "tg";
type Done = { yt: boolean; tg: boolean; at: number }; // at = jab dono ho gaye (24 ghante ka timer yahin se)
const NONE: Done = { yt: false, tg: false, at: 0 };

// In pages par popup nahi aata: Home, login, admin, legal. Baaki har page ek "feature" maana jata hai.
const EXEMPT = ["/admin", "/admin-login", "/login", "/signup", "/auth", "/forgot-password", "/reset-password", "/privacy", "/terms", "/about", "/contact"];
const exemptPath = (p: string) => p === "/" || EXEMPT.some((s) => p === s || p.startsWith(s + "/"));

const load = (): Done => {
  try {
    const o = JSON.parse(localStorage.getItem(STORE) || "{}");
    const at = Number(o.at) || 0;
    if (at && Date.now() - at >= DAY_MS) return NONE; // 24 ghante beet gaye -> popup phir se
    return { yt: o.yt === true, tg: o.tg === true, at };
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

// Brand logo (bhare hue) — YouTube aur Telegram
const fillSvg = (children: ReactNode, size = 26) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" focusable="false">{children}</svg>
);
const LOGO = {
  yt: fillSvg(<><path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.3 5 12 5 12 5s-6.3 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.76 2 12 2 12s0 3.24.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.7 19 12 19 12 19s6.3 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.4-4.8z" /><path d="m10 15 5-3-5-3z" fill="#fff" /></>, 28),
  tg: fillSvg(<path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />, 26),
};

const I = {
  out: <path d="M7 17L17 7M9 7h8v8" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

const CHANNELS: { key: Key; title: string; desc: string; cta: string; ctaDone: string; short: string; icon: ReactNode; match: (l: SocialLinkData) => boolean }[] = [
  { key: "yt", title: "YouTube Channel", desc: "Free Lectures • Exam Updates • Classes", cta: "Subscribe now", ctaDone: "Subscribed", short: "Subscribe", icon: LOGO.yt, match: (l) => l.key === "yt" || /youtube/i.test(l.name) },
  { key: "tg", title: "Telegram Channel", desc: "PDFs • Notes • Mock Tests • Study Material", cta: "Join Telegram", ctaDone: "Joined", short: "Join", icon: LOGO.tg, match: (l) => l.key === "tg" || /telegram/i.test(l.name) },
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

  // Phone/browser ki saved halat padho (search bots ko popup nahi dikhate).
  // Har page badalne par dobara padhte hain, taaki bahut der khuli rahi tab me bhi 24 ghante baad popup aa jaye.
  useEffect(() => {
    setDone(load());
    setBot(/bot|crawl|spider|slurp|lighthouse|pagespeed/i.test(navigator.userAgent));
    setReady(true);
  }, [path]);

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
    const n: Done = { ...done, [k]: true };
    if (n.yt && n.tg && !n.at) n.at = Date.now(); // dono ho gaye: yahin se 24 ghante ginte hain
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
      <div className="ac-wrap ac-fixed">
        <div className="ac-tilt">
          <div ref={box} className="ac-card" role="dialog" aria-modal="true" aria-labelledby="gt-h" tabIndex={-1}>
            {/* Krishna box (Login card jaisa) */}
            <aside className="ac-story">
              <KrishnaBox />
            </aside>

            <div className="ac-formside">
              <div className="ac-head">
                <h2 id="gt-h">Join Our Community</h2>
                <p lang="hi">अपनी तैयारी को अगले स्तर पर ले जाएं।</p>
              </div>

              <div className="ac-form">
                {CHANNELS.map((c) => {
                  const href = c.key === "yt" ? YT_URL : links.find(c.match)?.href ?? null;
                  const ok = done[c.key];
                  return (
                    <a key={c.key} className={`ac-sbtn gt-btn gt-${c.key}${ok ? " is-done" : ""}`} href={href ?? "#"} target="_blank" rel="noopener noreferrer"
                      aria-label={`${ok ? c.ctaDone : c.cta} — ${c.title}`} onClick={mark(c.key, href)}>
                      <span className="ac-lbl">
                        <span className="gt-ico">{ok ? svg(I.check, 24) : c.icon}</span>
                        <span className="gt-txt">
                          <b>{c.title}</b>
                          <small>{c.desc}</small>
                        </span>
                        <span className="gt-cta">{ok ? <>{svg(I.check, 13)}Done</> : <>{c.short}{svg(I.out, 13)}</>}</span>
                      </span>
                    </a>
                  );
                })}

                <div className={`ac-msg show ${unlocked ? "ok" : "info"}`} role="status" aria-live="polite" lang="hi">
                  {unlocked ? "बहुत बढ़िया! अब आप आगे बढ़ सकते हैं।" : "दोनों चैनल जॉइन करने के बाद आगे बढ़ें।"}
                </div>
                {note && !unlocked ? <div className="ac-msg show err2" role="alert">{note}</div> : null}

                {unlocked ? (
                  <button type="button" className="ac-sbtn g" onClick={close}><span className="ac-lbl">Continue</span></button>
                ) : null}

                <p className="ac-alt">ये पॉपअप 24 घंटे में एक बार आता है।</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
