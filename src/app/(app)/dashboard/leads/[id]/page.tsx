import { Sparkles } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { Badge } from "@/components/dashboard/badge";
import { GlassCard } from "@/components/dashboard/glass-card";
import { SectionHeader } from "@/components/dashboard/section-header";
import { createClient } from "@/lib/supabase/server";
import {
  getLeadTypeBadgeClass,
  getScoreBadgeClass,
  getStatusBadgeClass,
  prettyLabel,
} from "@/lib/ui/dashboard-styles";

const paramsSchema = z.object({
  id: z.uuid(),
});

export default async function LeadDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const parsedParams = paramsSchema.safeParse(await params);
  if (!parsedParams.success) {
    notFound();
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("org_id")
    .eq("id", user.id)
    .maybeSingle();

  const { data: lead } = profile?.org_id
    ? await supabase
        .from("leads")
        .select(
          "id, org_id, source, status, score, language, lead_type, full_name, email, phone, message, budget_min, budget_max, target_area, timeline_days, pre_approved, ai_summary, ai_payload, metadata, created_at, updated_at"
        )
        .eq("id", parsedParams.data.id)
        .eq("org_id", profile.org_id)
        .maybeSingle()
    : { data: null };

  if (!lead) {
    notFound();
  }

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-2 pt-1">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">Lead Details</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{lead.id}</p>
      </header>

      <GlassCard>
        <SectionHeader title="Contact Info" subtitle="Identity and qualification state." />
        <div className="mb-4 flex flex-wrap gap-2">
          <Badge className={getStatusBadgeClass(lead.status)}>{prettyLabel(lead.status)}</Badge>
          <Badge className={getScoreBadgeClass(lead.score)}>{prettyLabel(lead.score)}</Badge>
          <Badge className={getLeadTypeBadgeClass(lead.lead_type ?? null)}>
            {prettyLabel(lead.lead_type ?? null)}
          </Badge>
        </div>

        <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Name</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">{lead.full_name ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Email</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">{lead.email ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Phone</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">{lead.phone ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Language</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">{lead.language ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Source</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">{prettyLabel(lead.source)}</dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Pre-approved</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">
              {lead.pre_approved ? "Yes" : "No"}
            </dd>
          </div>
        </dl>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Qualification Details" subtitle="Structured extraction output." />
        <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Budget Min</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">{lead.budget_min ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Budget Max</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">{lead.budget_max ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Target Area</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">{lead.target_area ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Timeline</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">
              {lead.timeline_days !== null ? `${lead.timeline_days} days` : "-"}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Created</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">
              {new Date(lead.created_at).toLocaleString("en-CA")}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">Updated</dt>
            <dd className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">
              {new Date(lead.updated_at).toLocaleString("en-CA")}
            </dd>
          </div>
        </dl>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Raw Message" subtitle="Original inbound message." />
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">{lead.message}</p>
      </GlassCard>

      <GlassCard className="rounded-2xl border border-blue-200 ring-1 ring-blue-200 bg-blue-50 p-6 dark:border-blue-500/20 dark:ring-blue-500/20 dark:bg-slate-900/70 dark:bg-gradient-to-br dark:from-blue-500/5 dark:to-transparent">
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">AI Summary</h2>
          </div>
          <p className="mt-2 text-sm text-gray-600 dark:text-zinc-300">Auto-generated qualification summary.</p>
        </div>
        <p className="whitespace-pre-wrap text-sm font-medium leading-relaxed text-gray-800 dark:text-zinc-200">
          {lead.ai_summary ?? "-"}
        </p>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Metadata" subtitle="Audit and debugging payloads." />
        <p className="mb-2 text-xs uppercase tracking-[0.08em] text-zinc-500">ai_payload</p>
        <pre className="overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-100 p-4 text-xs text-zinc-700 dark:border-white/10 dark:bg-black/20 dark:text-zinc-300">
          {JSON.stringify(lead.ai_payload ?? {}, null, 2)}
        </pre>
        <p className="mb-2 mt-4 text-xs uppercase tracking-[0.08em] text-zinc-500">metadata</p>
        <pre className="overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-100 p-4 text-xs text-zinc-700 dark:border-white/10 dark:bg-black/20 dark:text-zinc-300">
          {JSON.stringify(lead.metadata ?? {}, null, 2)}
        </pre>
      </GlassCard>
    </div>
  );
}
