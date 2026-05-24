"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";

type AuthMode = "sign-in" | "sign-up";

type AuthFormProps = {
  mode: AuthMode;
};

const copyByMode = {
  "sign-in": {
    title: "Sign in",
    action: "Sign in",
    switchLabel: "Create an account",
    switchHref: "/sign-up",
    endpoint: "/api/auth/sign-in",
  },
  "sign-up": {
    title: "Create account",
    action: "Create account",
    switchLabel: "Already have an account",
    switchHref: "/sign-in",
    endpoint: "/api/auth/sign-up",
  },
} satisfies Record<
  AuthMode,
  {
    title: string;
    action: string;
    switchLabel: string;
    switchHref: string;
    endpoint: string;
  }
>;

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const copy = copyByMode[mode];
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: ChangeEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const formData = new FormData(event.currentTarget);
    const payload = {
      ...(mode === "sign-up"
        ? { nickname: String(formData.get("nickname") ?? "") }
        : {}),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    };

    try {
      const response = await fetch(copy.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;

        setError(body?.message ?? "Authentication failed.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Authentication failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas-cream px-5 py-10 text-ink">
      <section className="w-full max-w-[420px]">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="text-base font-medium text-ink transition-opacity hover:opacity-70"
          >
            SeatLiberator
          </Link>
          <Link
            href={copy.switchHref}
            className="rounded-pill border border-ink bg-canvas-light px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-on-primary"
          >
            {copy.switchLabel}
          </Link>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-hairline-light bg-canvas-light p-8 shadow-soft"
        >
          <h1 className="font-display text-4xl font-light leading-none text-ink">
            {copy.title}
          </h1>

          <div className="mt-8 flex flex-col gap-4">
            {mode === "sign-up" ? (
              <label className="flex flex-col gap-2 text-sm font-medium text-ink">
                Nickname
                <input
                  name="nickname"
                  autoComplete="nickname"
                  required
                  minLength={1}
                  className="min-h-11 rounded-md border border-hairline-light bg-canvas-light px-3 py-2 text-base font-normal outline-none transition-colors focus:border-ink"
                />
              </label>
            ) : null}

            <label className="flex flex-col gap-2 text-sm font-medium text-ink">
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                className="min-h-11 rounded-md border border-hairline-light bg-canvas-light px-3 py-2 text-base font-normal outline-none transition-colors focus:border-ink"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-ink">
              Password
              <input
                name="password"
                type="password"
                autoComplete={
                  mode === "sign-in" ? "current-password" : "new-password"
                }
                required
                minLength={1}
                className="min-h-11 rounded-md border border-hairline-light bg-canvas-light px-3 py-2 text-base font-normal outline-none transition-colors focus:border-ink"
              />
            </label>
          </div>

          {error ? (
            <p className="mt-5 rounded-md bg-[#fff3f3] px-3 py-2 text-sm font-medium text-[#8a1f1f]">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="mt-8 min-h-11 w-full rounded-pill bg-ink px-6 py-3 text-base font-medium text-on-primary transition-colors hover:bg-shade-70 disabled:cursor-not-allowed disabled:bg-shade-40"
          >
            {pending ? "Please wait" : copy.action}
          </button>
        </form>
      </section>
    </main>
  );
}
