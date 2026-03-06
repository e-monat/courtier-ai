export type LeadStatus = "new" | "contacted" | "qualified" | "won" | "lost";
export type LeadScore = "hot" | "warm" | "cold";
export type LeadType = "buyer" | "seller" | "unknown" | null;

const statusClassMap: Record<LeadStatus, string> = {
  new: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  contacted: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  qualified: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  won: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  lost: "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

const scoreClassMap: Record<LeadScore, string> = {
  hot: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  warm: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  cold: "bg-slate-200 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
};

const leadTypeClassMap: Record<Exclude<LeadType, null>, string> = {
  buyer: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  seller: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  unknown: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

export function getStatusBadgeClass(status: LeadStatus | string | null): string {
  if (!status) {
    return "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400";
  }
  return (
    statusClassMap[status as LeadStatus] ??
    "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
  );
}

export function getScoreBadgeClass(score: LeadScore | string | null): string {
  if (!score) {
    return "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400";
  }
  return (
    scoreClassMap[score as LeadScore] ??
    "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
  );
}

export function getLeadTypeBadgeClass(leadType: LeadType | string): string {
  if (!leadType) {
    return "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400";
  }
  return (
    leadTypeClassMap[leadType as Exclude<LeadType, null>] ??
    "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
  );
}

export function prettyLabel(value: string | null | undefined): string {
  if (!value) {
    return "-";
  }
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
