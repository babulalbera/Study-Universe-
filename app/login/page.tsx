import { redirect } from "next/navigation";

// Visitors ke liye login hata diya gaya hai (Guest account apne aap banta hai). Purane /login links Home par jaate hain.
// Admin ke purane links (?next=/admin... ya Google error) Admin Login par jaate hain.
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  if (error || (next && next.startsWith("/admin"))) {
    const q = new URLSearchParams();
    if (next) q.set("next", next);
    if (error) q.set("error", error);
    redirect(`/admin-login?${q.toString()}`);
  }
  redirect("/");
}
