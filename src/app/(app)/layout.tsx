import Link from "next/link";
import { UserButton } from "@neondatabase/auth/react/ui";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-black/10 dark:border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Foodz
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/menu" className="hover:opacity-70">
              Menú
            </Link>
            <Link href="/platos" className="hover:opacity-70">
              Platos
            </Link>
            <Link href="/ingredientes" className="hover:opacity-70">
              Ingredientes
            </Link>
            <UserButton size="icon" />
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
