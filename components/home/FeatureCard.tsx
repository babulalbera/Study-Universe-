"use client";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { FeatureCardData } from "@/features/home/data";
import { useToast } from "@/components/ui/Toast";

export default function FeatureCard({ card, index }: { card: FeatureCardData; index: number }) {
  const toast = useToast();
  const style = {
    "--i": index, "--c": card.color, "--b1": `${card.bg1}cc`, "--b2": `${card.bg2}e6`,
    "--bd": `${card.color}38`, "--gl": `${card.color}4d`,
  } as CSSProperties;
  const premium = card.href === "/free-course"; // Premium wala card: sona ka tag

  const inner = (
    <>
      {premium && (
        <span aria-hidden="true" style={{ position: "absolute", left: 10, top: 10, zIndex: 2, padding: "3px 9px", borderRadius: 999, fontSize: 11, fontWeight: 700, color: "#1a1424", background: "linear-gradient(180deg,#ffe082,#d4af37)", boxShadow: "0 4px 12px rgba(212,175,55,.35)" }}>
          👑 Premium
        </span>
      )}
      <span className="dot" />
      <span className="ico">
        <Image src={card.icon} alt="" width={48} height={48} draggable={false} />
      </span>
      <span className="nm">{card.title}</span>
      <span className="ds">{card.description}</span>
      <span className="btn">Explore →</span>
    </>
  );

  if (!card.href) {
    return (
      <a href="#" className="card" style={style} aria-label={card.title}
        onClick={(e) => { e.preventDefault(); toast(`${card.title} ka link abhi set nahi hai`); }}>
        {inner}
      </a>
    );
  }
  if (/^https?:/.test(card.href)) {
    return <a href={card.href} target="_blank" rel="noopener noreferrer" className="card" style={style} aria-label={card.title}>{inner}</a>;
  }
  return <Link href={card.href} prefetch={false} className="card" style={style} aria-label={card.title}>{inner}</Link>;
}
