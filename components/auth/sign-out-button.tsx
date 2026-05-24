"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);

    await fetch("/api/auth/sign-out", {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
    });

    router.refresh();
    setPending(false);
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={handleSignOut}
      className="rounded-pill border border-ink bg-canvas-light px-5 py-3 text-base font-medium text-ink transition-colors hover:bg-ink hover:text-on-primary disabled:cursor-not-allowed disabled:border-shade-40 disabled:text-shade-50"
    >
      {pending ? "Signing out" : "Sign out"}
    </button>
  );
}
