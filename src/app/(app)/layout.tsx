import Link from "next/link";
import { Building2 } from "lucide-react";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AppShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-white text-zinc-900 dark:from-[#0B1220] dark:via-[#0F172A] dark:to-[#020617] dark:text-zinc-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_10%,rgba(59,130,246,0.12),transparent_35%),radial-gradient(circle_at_90%_0%,rgba(168,85,247,0.08),transparent_30%)]" />
      <div className="relative mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
            <div className="flex h-full flex-col rounded-2xl border border-zinc-200/70 bg-white/75 p-4 shadow-[0_12px_30px_rgba(2,6,23,0.08)] backdrop-blur-md dark:border-white/10 dark:bg-white/7 dark:shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
              <div className="mb-5 flex items-center gap-3 px-2 py-1">
                <div className="rounded-xl border border-zinc-200 bg-white p-2 dark:border-white/10 dark:bg-white/10">
                  <Building2 className="h-4 w-4 text-zinc-700 dark:text-zinc-200" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-white">Courtier AI</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Lead Response Engine</p>
                </div>
              </div>

              <SidebarNav />

              <div className="mt-auto space-y-2 border-t border-zinc-200/80 pt-4 dark:border-white/10">
                <ThemeToggle />
                <form action="/logout" method="post">
                  <button
                    type="submit"
                    className="w-full rounded-2xl border border-zinc-300/80 bg-white/80 px-3.5 py-2 text-left text-xs font-medium text-zinc-700 transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
                  >
                    Logout
                  </button>
                </form>
                <Link
                  href="/"
                  className="block rounded-xl px-1 text-xs text-zinc-600 transition-colors hover:text-zinc-800 dark:text-zinc-300 dark:hover:text-white"
                >
                  Back to home
                </Link>
              </div>
            </div>
          </aside>

          <section className="min-w-0">{children}</section>
        </div>
      </div>
    </main>
  );
}
