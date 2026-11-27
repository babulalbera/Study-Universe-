"use client";
import { useState } from "react";

export default function CopyCode({ code }: { code: string }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(code); setDone(true); setTimeout(() => setDone(false), 2000); } catch { /* user haath se copy kar lega */ }
  }
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "center", margin: "18px 0 6px" }}>
      <div className="ph-code" aria-label="Aapka code">{code}</div>
      <button type="button" className="ph-btn" onClick={copy}>{done ? "✓ Copy ho gaya" : "📋 Code copy karo"}</button>
    </div>
  );
}
