import Link from "next/link";
import "./back-link.css";

// Upar ka "Back" button: chhota gol icon + sirf "Back" likha. title = kahan wapas jayega (screen reader ke liye).
export default function BackLink({ href, title }: { href: string; title?: string }) {
  return (
    <nav className="su-back-wrap" aria-label="Wapas jao">
      <Link href={href} className="su-back" title={title ? `Wapas: ${title}` : "Wapas"} aria-label={title ? `Back, ${title}` : "Back"}>
        <span className="su-back-ic" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
        </span>
        <span>Back</span>
      </Link>
    </nav>
  );
}
