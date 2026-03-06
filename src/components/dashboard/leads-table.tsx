import { LeadListItem } from "@/components/dashboard/lead-list-item";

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

type LeadsTableProps = {
  leads: LeadRow[];
  compact?: boolean;
};

export function LeadsTable({ leads, compact = false }: LeadsTableProps) {
  if (leads.length === 0) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">No leads found.</p>;
  }

  return (
    <div className="space-y-3">
      {leads.map((lead) => (
        <LeadListItem key={lead.id} lead={lead} compact={compact} />
      ))}
    </div>
  );
}
