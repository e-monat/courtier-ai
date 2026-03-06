import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-100 via-zinc-50 to-white px-6 py-10 text-zinc-900 dark:from-zinc-950 dark:via-slate-950 dark:to-black dark:text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(59,130,246,0.1),transparent_40%)]" />
      <div className="relative mx-auto flex min-h-[80vh] w-full max-w-3xl flex-col items-center justify-center gap-6 text-center">
        <div className="absolute right-0 top-0">
          <ThemeToggle />
        </div>

        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">Courtier AI</h1>
        <p className="max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
          SaaS de gestion et qualification automatique des leads immobiliers.
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/login"
            className="rounded-xl border border-zinc-900 bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:border-white/20 dark:bg-white/10 dark:hover:bg-white/15"
          >
            Se connecter
          </Link>
          <Link
            href="/signup"
            className="rounded-xl border border-zinc-300/80 bg-white/80 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
          >
            Creer un compte
          </Link>
          <Link
            href="/dashboard"
            className="rounded-xl border border-zinc-300/80 bg-white/80 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
