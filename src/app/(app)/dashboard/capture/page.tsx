import { redirect } from "next/navigation";
import { GlassCard } from "@/components/dashboard/glass-card";
import { SectionHeader } from "@/components/dashboard/section-header";
import { createClient } from "@/lib/supabase/server";

export default async function CapturePage() {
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

  const { data: organization } = profile?.org_id
    ? await supabase
        .from("organizations")
        .select("public_lead_key")
        .eq("id", profile.org_id)
        .maybeSingle()
    : { data: null };

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-2 pt-1">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">Capture</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Public lead intake endpoint and sharing link.</p>
      </header>

      <GlassCard>
        <SectionHeader title="Public Lead Form" subtitle="Share this URL on your website or social bios." />
        <code className="block rounded-xl border border-zinc-200 bg-zinc-100 px-3 py-2 text-xs text-zinc-700 dark:border-white/10 dark:bg-black/20 dark:text-zinc-300">
          {organization?.public_lead_key ? `/lead-capture/${organization.public_lead_key}` : "No key available"}
        </code>
      </GlassCard>
    </div>
  );
}
