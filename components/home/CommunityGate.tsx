"use client";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import type { SocialLinkData } from "@/features/home/data";
import { useToast } from "@/components/ui/Toast";
import "./community-gate.css";

// Home ka "Join Our Community" screen: pehle YouTube + Telegram, phir "Unlock".
// Links Admin panel ke social_links se aate hain (key: yt / tg), isliye link badalne ke liye code nahi chhuna.
// NOTE: ye bharose par chalta hai — link khulte hi "done" maan lete hain. Asli join/subscribe ki jaanch nahi hoti.

const STORE = "su-gate-v1";
type Key = "yt" | "tg";
type Done = Record<Key, boolean>;
const NONE: Done = { yt: false, tg: false };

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
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

const I = {
  cap: <><path d="M2 9l10-5 10 5-10 5L2 9z" /><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" /><path d="M22 9v5.5" /></>,
  yt: <><rect x="2.5" y="5" width="19" height="14" rx="4" /><path d="M10 9.5v5l4.5-2.5z" /></>,
  tg: <><path d="M21 3L3 10.2l6 2.4 2.4 6.6 3.2-4.3 4.6 3.4L21 3z" /><path d="M9 12.6L21 3" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 018 0v3" /></>,
  open: <><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 017.6-1.7" /></>,
  out: <path d="M7 17L17 7M9 7h8v8" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  down: <path d="M12 4v15M6 13l6 6 6-6" />,
};

const CHANNELS: { key: Key; title: string; desc: string; cta: string; ctaDone: string; icon: ReactNode; match: (l: SocialLinkData) => boolean }[] = [
  { key: "yt", title: "YouTube Channel", desc: "Free Lectures • Exam Updates • Classes", cta: "Subscribe now", ctaDone: "Subscribed", icon: I.yt, match: (l) => l.key === "yt" || /youtube/i.test(l.name) },
  { key: "tg", title: "Telegram Channel", desc: "PDFs • Notes • Mock Tests • Study Material", cta: "Join Telegram", ctaDone: "Joined", icon: I.tg, match: (l) => l.key === "tg" || /telegram/i.test(l.name) },
];

export default function CommunityGate({ links }: { links: SocialLinkData[] }) {
  const toast = useToast();
  const [done, setDone] = useState<Done>(NONE);
  const [shake, setShake] = useState(false);

  useEffect(() => { setDone(load()); }, []);

  const count = Number(done.yt) + Number(done.tg);
  const unlocked = count === 2;

  const mark = (k: Key, href: string | null) => (e: MouseEvent) => {
    if (!href) { e.preventDefault(); toast("Is channel ka link abhi set nahi hai"); return; }
    const n = { ...done, [k]: true };
    setDone(n);
    save(n);
    if (n.yt && n.tg) toast("Unlock ho gaya — ab aage badho");
  };

  const next = () => {
    if (!unlocked) {
      toast("Pehle dono channel join karo");
      setShake(true);
      window.setTimeout(() => setShake(false), 500);
      return;
    }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("tools")?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };

  return (
    <section className="gt" aria-labelledby="gt-h">
      <div className="gt-cap" aria-hidden="true">{svg(I.cap, 34)}</div>
      <p className="gt-brand">Study Universe</p>
      <h2 id="gt-h" className="gt-h">Join Our Community</h2>
      <p className="gt-sub" lang="hi">अपनी तैयारी को अगले स्तर पर ले जाएं।</p>
      <hr className="gt-rule" />

      {CHANNELS.map((c) => {
        const href = links.find(c.match)?.href ?? null;
        const ok = done[c.key];
        return (
          <article key={c.key} className={`gt-card gt-${c.key}${ok ? " is-done" : ""}`}>
            <header className="gt-row">
              <span className="gt-ic">{svg(c.icon, 30)}</span>
              <h3 className="gt-t">{c.title}</h3>
              <span className={ok ? "gt-pill gt-pill-ok" : "gt-pill"}>{ok ? "✓ Done" : "Free"}</span>
            </header>
            <p className="gt-d">{c.desc}</p>
            <a className="gt-btn" href={href ?? "#"} target="_blank" rel="noopener noreferrer" onClick={mark(c.key, href)}>
              <span>{ok ? c.ctaDone : c.cta}</span>
              {svg(ok ? I.check : I.out, 18)}
            </a>
          </article>
        );
      })}

      <div className={`gt-lock${unlocked ? " is-open" : ""}${shake ? " is-shake" : ""}`} role="status" aria-live="polite">
        <span className="gt-lk">{svg(unlocked ? I.open : I.lock, 30)}</span>
        <h3 className="gt-lt">{unlocked ? "Study Universe Unlocked" : "Unlock Study Universe"}</h3>
        <p className="gt-ld" lang="hi">{unlocked ? "बहुत बढ़िया! अब आप आगे बढ़ सकते हैं।" : "दोनों चैनल जॉइन करने के बाद आगे बढ़ें।"}</p>
        <span className="gt-dots" role="img" aria-label={`${count} of 2 done`}>
          <i className={done.yt ? "on" : ""} />
          <i className={done.tg ? "on" : ""} />
        </span>
      </div>

      <p className="gt-foot">Learn • Grow • Achieve</p>
      <button type="button" className={`gt-next${unlocked ? " is-ready" : ""}`} onClick={next} aria-label={unlocked ? "Aage badho: tools dekho" : "Pehle dono channel join karo"}>
        {svg(I.down, 26)}
      </button>
    </section>
  );
}
