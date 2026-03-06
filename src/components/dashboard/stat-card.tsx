import { ReactNode } from "react";
import { GlassCard } from "@/components/dashboard/glass-card";

type StatCardProps = {
  label: string;
  value: number;
  tone?: "default" | "hot" | "warm" | "cold";
  icon?: ReactNode;
};

const toneClasses: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "text-zinc-900 dark:text-white",
  hot: "text-red-700 dark:text-red-300",
  warm: "text-amber-400",
  cold: "text-slate-700 dark:text-slate-200",
};

export function StatCard({ label, value, tone = "default", icon }: StatCardProps) {
  return (
    <GlassCard className="p-5 transition duration-200 hover:-translate-y-0.5 hover:border-zinc-300/80 hover:bg-white/90 dark:hover:border-white/20 dark:hover:bg-white/[0.1]">
      <div className="flex items-start justify-between gap-4">
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-900 dark:text-white">{label}</p>
        {icon ? (
          <div className="rounded-xl bg-zinc-900/5 p-2 text-zinc-500 dark:bg-white/10 dark:text-zinc-200">
            {icon}
          </div>
        ) : null}
      </div>
      <p className={["mt-4 text-3xl font-semibold tracking-tight", toneClasses[tone]].join(" ")}>{value}</p>
    </GlassCard>
  );
}
