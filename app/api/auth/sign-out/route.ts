import { NextResponse } from "next/server";

import { clearAuthTokenCookies } from "@/lib/auth/cookies";

export async function POST() {
  const response = NextResponse.json({ authenticated: false });

  clearAuthTokenCookies(response);

  return response;
}
