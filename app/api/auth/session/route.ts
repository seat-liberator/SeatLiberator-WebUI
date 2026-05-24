import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { hasAuthTokenCookie } from "@/lib/auth/cookies";

export async function GET() {
  const cookieStore = await cookies();

  return NextResponse.json({
    authenticated: hasAuthTokenCookie(cookieStore),
  });
}
