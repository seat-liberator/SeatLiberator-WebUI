import { cookies } from "next/headers";
import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { hasAuthTokenCookie } from "@/lib/auth/cookies";

export default async function Home() {
  const cookieStore = await cookies();
  const authenticated = hasAuthTokenCookie(cookieStore);

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas-cream px-5 text-ink">
      <section className="flex flex-col items-center gap-6 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.06em] text-shade-50">
          Auth status
        </p>
        <h1 className="font-display text-5xl font-light leading-none">
          {authenticated ? "Signed in" : "Signed out"}
        </h1>

        {authenticated ? (
          <SignOutButton />
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/sign-in"
              className="rounded-pill bg-ink px-5 py-3 text-base font-medium text-on-primary transition-colors hover:bg-shade-70"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="rounded-pill border border-ink bg-canvas-light px-5 py-3 text-base font-medium text-ink transition-colors hover:bg-ink hover:text-on-primary"
            >
              Create account
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
