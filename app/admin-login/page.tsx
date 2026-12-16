import type { Metadata } from "next";
import AuthCard from "@/components/auth/AuthCard";

// Sirf Admin ke liye. Baaki visitors ko login ki zaroorat nahi (unhe apne aap Guest account milta hai).
export const metadata: Metadata = { title: "Admin Login", robots: { index: false, follow: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const notice = error ? "Google login पूरा नहीं हुआ (शायद आपने cancel किया)। दोबारा try करो।" : undefined;
  const to = next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
  return <AuthCard admin next={to} notice={notice} />;
}
