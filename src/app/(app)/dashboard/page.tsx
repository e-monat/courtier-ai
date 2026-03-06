import Link from "next/link";
import { Clock3, Flame, Snowflake, Users } from "lucide-react";
import { redirect } from "next/navigation";
import { GlassCard } from "@/components/dashboard/glass-card";
import { LeadsTable } from "@/components/dashboard/leads-table";
import { SectionHeader } from "@/components/dashboard/section-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, org_id")
    .eq("id", user.id)
    .maybeSingle();

  const { data: organization } = profile?.org_id
    ? await supabase
        .from("organizations")
        .select("name, public_lead_key")
        .eq("id", profile.org_id)
        .maybeSingle()
    : { data: null };

  const orgId = profile?.org_id ?? null;

  const [{ count: totalLeads }, { count: hotLeads }, { count: warmLeads }, { count: coldLeads }] =
    orgId
      ? await Promise.all([
          supabase
            .from("leads")
            .select("*", { count: "exact", head: true })
            .eq("org_id", orgId),
          supabase
            .from("leads")
            .select("*", { count: "exact", head: true })
            .eq("org_id", orgId)
            .eq("score", "hot"),
          supabase
            .from("leads")
            .select("*", { count: "exact", head: true })
            .eq("org_id", orgId)
            .eq("score", "warm"),
          supabase
            .from("leads")
            .select("*", { count: "exact", head: true })
            .eq("org_id", orgId)
            .eq("score", "cold"),
        ])
      : [{ count: 0 }, { count: 0 }, { count: 0 }, { count: 0 }];

  const { data: recentLeads } = orgId
    ? await supabase
        .from("leads")
        .select(
          "id, full_name, email, phone, status, score, lead_type, target_area, timeline_days, pre_approved, source, created_at"
        )
        .eq("org_id", orgId)
        .order("created_at", { ascending: false })
        .limit(6)
    : { data: [] };

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-2 pt-1">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-300">
          Welcome back, {profile?.full_name ?? user.email ?? "Agent"}. Here is your live pipeline snapshot.
        </p>
      </header>

      <div className="grid gap-4 xl:grid-cols-3">
        <GlassCard className="xl:col-span-2">
          <SectionHeader title="Organization" subtitle="Workspace identity and onboarding entrypoint." />
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">Agent</p>
              <p className="mt-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {profile?.full_name ?? user.email ?? "-"}
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-300">Role: {profile?.role ?? "-"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                Organization
              </p>
              <p className="mt-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {organization?.name ?? "-"}
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-300">{user.email ?? "-"}</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <SectionHeader title="Capture" subtitle="Public lead form URL." />
          <code className="block rounded-xl border border-zinc-200 bg-zinc-100 px-3 py-2 text-xs text-zinc-700 dark:border-white/10 dark:bg-black/20 dark:text-zinc-200">
            {organization?.public_lead_key ? `/lead-capture/${organization.public_lead_key}` : "No key available"}
          </code>
          <Link
            href="/dashboard/capture"
            className="mt-4 inline-flex text-xs font-medium text-zinc-600 underline-offset-2 hover:underline dark:text-zinc-300"
          >
            Open capture settings
          </Link>
        </GlassCard>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Leads" value={totalLeads ?? 0} icon={<Users className="h-4 w-4" />} />
        <StatCard label="Hot Leads" value={hotLeads ?? 0} tone="hot" icon={<Flame className="h-4 w-4" />} />
        <StatCard label="Warm Leads" value={warmLeads ?? 0} tone="warm" icon={<Clock3 className="h-4 w-4" />} />
        <StatCard
          label="Cold Leads"
          value={coldLeads ?? 0}
          tone="cold"
          icon={<Snowflake className="h-4 w-4" />}
        />
      </section>

      <GlassCard>
        <SectionHeader
          title="Recent Leads"
          subtitle="Latest contacts flowing into your CRM."
          action={
            <Link
              className="rounded-2xl border border-zinc-300/80 bg-white/80 px-3.5 py-2 text-xs font-medium text-zinc-700 transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
              href="/dashboard/leads"
            >
              View all leads
            </Link>
          }
        />
        <LeadsTable leads={recentLeads ?? []} compact />
      </GlassCard>
    </div>
  );
}
