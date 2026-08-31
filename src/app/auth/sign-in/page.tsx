"use client";

import { AuthView } from "@neondatabase/auth/react/ui";

export default function SignInPage() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <AuthView pathname="sign-in" />
    </main>
  );
}
