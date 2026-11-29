"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

// "Premium Unlock" popup: bahar dabane, Esc ya ✕ se band. Khulte hi piche ka page scroll nahi hota.
export default function VerifyModal({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    window.addEventListener("keydown", onKey);
    dialog.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="ph-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ph ph-modal-in" role="dialog" aria-modal="true" aria-label="Premium unlock" tabIndex={-1} ref={dialog}>
        <button type="button" className="ph-mclose" onClick={onClose} aria-label="Band karo">✕</button>
        {children}
      </div>
    </div>,
    document.body,
  );
}
