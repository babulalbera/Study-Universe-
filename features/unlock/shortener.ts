import "server-only";

export type ShortProvider = { api_url: string; api_key: string };

// AdLinkFly type API (AroLinks, GPLinks, VPLink sab): GET <api_url>?api=TOKEN&url=LINK&format=text
export async function shorten(p: ShortProvider, dest: string): Promise<string | null> {
  try {
    const sep = p.api_url.includes("?") ? "&" : "?";
    const res = await fetch(`${p.api_url}${sep}api=${encodeURIComponent(p.api_key)}&url=${encodeURIComponent(dest)}&format=text`, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const text = (await res.text()).trim();
    if (/^https?:\/\/\S+$/.test(text)) return text;
    try { // format=text na maane to JSON jawab
      const j = JSON.parse(text) as Record<string, unknown>;
      const u = String(j.shortenedUrl ?? j.shortened_url ?? j.short_url ?? "").replace(/\\\//g, "/");
      if (/^https?:\/\/\S+$/.test(u)) return u;
    } catch { /* JSON nahi tha */ }
    return null;
  } catch {
    return null;
  }
}
