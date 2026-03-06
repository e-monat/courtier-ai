import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ThemeToggle } from "@/components/theme-toggle";
import { createClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

async function login(formData: FormData) {
  "use server";

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect("/login?error=Invalid+email+or+password+format");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  redirect("/dashboard");
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-100 via-zinc-50 to-white px-6 py-10 text-zinc-900 dark:from-zinc-950 dark:via-slate-950 dark:to-black dark:text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(59,130,246,0.1),transparent_40%)]" />
      <div className="relative mx-auto flex min-h-[80vh] w-full max-w-md flex-col justify-center">
        <div className="mb-4 flex justify-end">
          <ThemeToggle />
        </div>

        <h1 className="mb-2 text-2xl font-semibold text-zinc-900 dark:text-white">Login</h1>
        <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">Sign in to access your dashboard.</p>

        {error ? (
          <p className="mb-4 rounded-xl border border-red-300/60 bg-red-100 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </p>
        ) : null}

        <form
          action={login}
          className="space-y-4 rounded-2xl border border-zinc-200/80 bg-white/70 p-5 shadow-[0_18px_45px_-35px_rgba(15,23,42,0.3)] backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:shadow-[0_20px_50px_-30px_rgba(0,0,0,0.85)]"
        >
          <div className="space-y-1">
            <label htmlFor="email" className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none transition focus:border-zinc-500 dark:border-white/15 dark:bg-black/20 dark:text-zinc-100 dark:focus:border-white/30"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="password" className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none transition focus:border-zinc-500 dark:border-white/15 dark:bg-black/20 dark:text-zinc-100 dark:focus:border-white/30"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl border border-zinc-900 bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:border-white/20 dark:bg-white/10 dark:hover:bg-white/15"
          >
            Sign in
          </button>
        </form>

        <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
          No account?{" "}
          <Link href="/signup" className="font-medium text-zinc-900 underline underline-offset-2 dark:text-zinc-100">
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}
