import { NextResponse } from "next/server";

// Email-link login hata diya gaya hai. Purane email ke links yahan aate hain to Home par bhej dete hain.
export async function GET(request: Request) {
  return NextResponse.redirect(`${new URL(request.url).origin}/`);
}
