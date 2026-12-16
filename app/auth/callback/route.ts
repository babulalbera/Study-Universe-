import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Ab sirf Admin ka Google login yahin wapas aata hai.
const safeNext = (n: string | null) => (n && n.startsWith("/admin") && !n.startsWith("//") && !n.includes("\\") ? n : "/admin");

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  // User ne cancel kiya ya Google ne mana kiya
  if (searchParams.get("error")) return NextResponse.redirect(`${origin}/admin-login?error=oauth`);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safeNext(searchParams.get("next"))}`);
  }
  return NextResponse.redirect(`${origin}/admin-login?error=confirm`);
}
