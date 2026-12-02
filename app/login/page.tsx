import type { Metadata } from "next";
import AuthCard from "@/components/auth/AuthCard";

export const metadata: Metadata = { title: "Login", robots: { index: false, follow: true } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const notice =
    error === "expired"
      ? "Link पुराना हो गया है। नीचे Continue with Google दबाकर दोबारा Login करो।"
      : error
        ? "Google login पूरा नहीं हुआ (शायद आपने cancel किया)। दोबारा try करो।"
        : undefined;
  const gate = !notice && !!next; // kisi feature se redirect hokar aaya
  return <AuthCard next={next} notice={notice ?? (gate ? "Ye feature use karne ke liye pehle Google se Login karo. Login ke baad seedha wapas yahin aaoge." : undefined)} gate={gate} />;
}
