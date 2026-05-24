import { NextResponse } from "next/server";

import {
  postSeatLiberatorJson,
  toClientApiError,
  type CredentialSignInRequest,
  type IssuedTokenEntry,
} from "@/lib/api/seatliberator";
import { setAuthTokenCookies } from "@/lib/auth/cookies";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const payload = (await request.json()) as Partial<CredentialSignInRequest>;

  if (!payload.email || !payload.password) {
    return NextResponse.json(
      {
        message: "Email and password are required.",
        code: "AUTH_FORM_INVALID",
      },
      { status: 400 },
    );
  }

  try {
    const tokens = await postSeatLiberatorJson<
      CredentialSignInRequest,
      IssuedTokenEntry
    >("/v1/auth/sign-in", {
      email: payload.email,
      password: payload.password,
    });
    const response = NextResponse.json({ authenticated: true });

    setAuthTokenCookies(response, tokens);

    return response;
  } catch (error) {
    const clientError = toClientApiError(error);

    return NextResponse.json(clientError, { status: clientError.status });
  }
}
