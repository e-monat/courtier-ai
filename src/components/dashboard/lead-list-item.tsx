import Link from "next/link";
import { Badge } from "@/components/dashboard/badge";
import {
  getLeadTypeBadgeClass,
  getScoreBadgeClass,
  getStatusBadgeClass,
  prettyLabel,
} from "@/lib/ui/dashboard-styles";

type LeadRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone?: string | null;
  status: string;
  score: string;
  lead_type?: string | null;
  target_area?: string | null;
  timeline_days?: number | null;
  pre_approved?: boolean | null;
  source?: string;
  created_at: string;
};

function formatLeadDate(value: string, withTime = true): string {
  const date = new Date(value);
  const datePart = new Intl.DateTimeFormat("en-CA", {
    month: "short",
    day: "numeric",
  }).format(date);

  if (!withTime) {
    return datePart;
  }

  const timePart = new Intl.DateTimeFormat("en-CA", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  return `${datePart} • ${timePart}`;
}

export function LeadListItem({ lead, compact = false }: { lead: LeadRow; compact?: boolean }) {
  return (
    <Link
      href={`/dashboard/leads/${lead.id}`}
      className="block rounded-2xl border border-zinc-200/80 bg-white/75 p-4 transition-all duration-200 hover:scale-[1.01] hover:bg-black/5 dark:border-white/10 dark:bg-slate-900/70 dark:backdrop-blur-md dark:hover:border-white/15 dark:hover:bg-slate-800/90"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
              {lead.full_name ?? lead.email ?? "Unnamed lead"}
            </p>
            <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-300">
              {lead.email ?? lead.phone ?? "No contact"}
            </p>
          </div>
          <p className="shrink-0 text-xs text-zinc-500 dark:text-zinc-300">
            {formatLeadDate(lead.created_at, true)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge className={getLeadTypeBadgeClass(lead.lead_type ?? null)}>
            {prettyLabel(lead.lead_type ?? null)}
          </Badge>
          <Badge className={getStatusBadgeClass(lead.status)}>{prettyLabel(lead.status)}</Badge>
          <Badge className={getScoreBadgeClass(lead.score)}>{prettyLabel(lead.score)}</Badge>
        </div>

        {!compact ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-700 dark:text-zinc-200">
            <span>Area: {lead.target_area ?? "-"}</span>
            <span>
              Timeline:{" "}
              {lead.timeline_days !== null && lead.timeline_days !== undefined
                ? `${lead.timeline_days} days`
                : "-"}
            </span>
            <span>Pre-approved: {lead.pre_approved ? "Yes" : "No"}</span>
            <span className="text-zinc-500 dark:text-zinc-400">
              Source: {prettyLabel(lead.source ?? null)}
            </span>
          </div>
        ) : null}
      </div>
    </Link>
  );
}
