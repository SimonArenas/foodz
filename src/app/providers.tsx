"use client";

import Link from "next/link";
import { NeonAuthUIProvider } from "@neondatabase/auth/react/ui";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

const esLocalization = {
  SIGN_IN: "Iniciar sesión",
  SIGN_IN_DESCRIPTION: "Inicia sesión para administrar tu dieta y tus precios",
  DISABLED_CREDENTIALS_DESCRIPTION: "Elige un proveedor para iniciar sesión",
  SIGN_IN_WITH: "Iniciar sesión con",
  OR_CONTINUE_WITH: "O continúa con",
  SIGN_OUT: "Cerrar sesión",
  ACCOUNT: "Cuenta",
  APP: "Foodz",
};

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <NeonAuthUIProvider
      authClient={authClient}
      navigate={router.push}
      replace={router.replace}
      Link={Link}
      social={{ providers: ["google"] }}
      credentials={false}
      signUp={false}
      localization={esLocalization}
      redirectTo="/"
    >
      {children}
    </NeonAuthUIProvider>
  );
}
