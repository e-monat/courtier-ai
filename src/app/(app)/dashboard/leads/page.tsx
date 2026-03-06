import { redirect } from "next/navigation";
import { GlassCard } from "@/components/dashboard/glass-card";
import { LeadsTable } from "@/components/dashboard/leads-table";
import { SectionHeader } from "@/components/dashboard/section-header";
import { createClient } from "@/lib/supabase/server";

export default async function LeadsListPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("org_id")
    .eq("id", user.id)
    .maybeSingle();

  const { data: leads } = profile?.org_id
    ? await supabase
        .from("leads")
        .select(
          "id, full_name, email, phone, source, status, score, lead_type, target_area, timeline_days, pre_approved, created_at"
        )
        .eq("org_id", profile.org_id)
        .order("created_at", { ascending: false })
    : { data: [] };

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-2 pt-1">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">Leads</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Review, prioritize, and open any lead for full qualification context.
        </p>
      </header>

      <GlassCard>
        <SectionHeader title="Pipeline" subtitle="Every row is interactive and opens lead details." />
        <LeadsTable leads={leads ?? []} />
      </GlassCard>
    </div>
  );
}
