import type { CookieOptions } from "@supabase/ssr";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./env";

// Ab visitors ko login nahi karna padta. Har visitor ko apne aap ek "Guest" account (Supabase anonymous sign-in) mil jata hai,
// jisse Tasks, Mock test results, Bookmarks, Premium unlock sab pehle jaise chalte hain.
// Sirf /admin ke liye asli (Google) login chahiye.
const ADMIN_ONLY = ["/admin"];

// Guest account sirf in pages par (aur kisi bhi POST / form-action par) banta hai, taaki Home/About jaise pages par
// aane wale Google bots ya link-preview wale faltu guest users na banayein.
const GUEST_PAGES = ["/tasks", "/books", "/courses", "/free-course", "/mock-tests", "/results", "/profile"];
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|headless|lighthouse|pingdom|uptime|curl|wget|python|axios|node-fetch|go-http/i;

const matches = (path: string, list: string[]) => list.some((p) => (p.endsWith("/") ? path.startsWith(p) : path === p || path.startsWith(p + "/")));

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!isSupabaseConfigured()) return response; // keys ke bina site phir bhi khule

  const path = request.nextUrl.pathname;
  const needsAdmin = matches(path, ADMIN_ONLY);
  const hasAuthCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));

  const isPrefetch = request.headers.get("next-router-prefetch") !== null || request.headers.get("purpose") === "prefetch";
  const human = !BOT.test(request.headers.get("user-agent") ?? "") && !isPrefetch;
  const internal = path.startsWith("/api/") || path.startsWith("/auth") || path.startsWith("/get-code"); // webhook/health/OAuth/unlock-link par guest nahi banta
  const wantsGuest = human && !internal && (request.method === "POST" || matches(path, GUEST_PAGES));

  // Anjaan visitor, jise na guest chahiye na admin: Supabase call ki zaroorat nahi
  if (!hasAuthCookie && !needsAdmin && !wantsGuest) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list: { name: string; value: string; options?: CookieOptions }[]) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser(); // server se verify hota hai

  if (needsAdmin) {
    // Admin panel: sirf asli (Google) login. Guest ko Admin Login page par bheja jata hai.
    if (!user || user.is_anonymous) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin-login";
      url.search = `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
      return NextResponse.redirect(url);
    }
    return response;
  }

  // Guest account: pehli baar aane par chupchap ban jata hai (cookie me save). Fail ho to site phir bhi khuli rehti hai.
  if (!user && wantsGuest) {
    try { await supabase.auth.signInAnonymously(); } catch { /* Anonymous sign-ins Supabase me ON nahi hain to guest nahi banta */ }
  }

  return response;
}
