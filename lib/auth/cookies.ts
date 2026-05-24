import type { NextResponse } from "next/server";

import type { IssuedTokenEntry } from "@/lib/api/seatliberator";

export const accessTokenCookieName = "__seatliberator_access_token";
export const refreshTokenCookieName = "__seatliberator_refresh_token";

type ReadonlyCookieStore = {
  get(name: string): { value: string } | undefined;
};

type TokenCookieOptions = {
  httpOnly: true;
  sameSite: "lax";
  secure: boolean;
  path: "/";
  maxAge?: number;
};

export function hasAuthTokenCookie(cookieStore: ReadonlyCookieStore) {
  return Boolean(cookieStore.get(accessTokenCookieName)?.value);
}

export function setAuthTokenCookies(
  response: NextResponse,
  tokens: IssuedTokenEntry,
) {
  response.cookies.set(
    accessTokenCookieName,
    tokens.accessToken,
    createTokenCookie(tokens.accessToken),
  );
  response.cookies.set(
    refreshTokenCookieName,
    tokens.refreshToken,
    createTokenCookie(tokens.refreshToken),
  );
}

export function clearAuthTokenCookies(response: NextResponse) {
  response.cookies.set(accessTokenCookieName, "", createExpiredCookie());
  response.cookies.set(refreshTokenCookieName, "", createExpiredCookie());
}

function createTokenCookie(token: string): TokenCookieOptions {
  const maxAge = getJwtMaxAge(token);

  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(maxAge ? { maxAge } : {}),
  };
}

function createExpiredCookie(): TokenCookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}

function getJwtMaxAge(token: string) {
  const payload = token.split(".")[1];

  if (!payload) {
    return undefined;
  }

  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(
      Buffer.from(normalized, "base64").toString("utf8"),
    ) as { exp?: unknown };

    if (typeof decoded.exp !== "number") {
      return undefined;
    }

    return Math.max(0, decoded.exp - Math.floor(Date.now() / 1000));
  } catch {
    return undefined;
  }
}
