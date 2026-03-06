import { GlassCard } from "@/components/dashboard/glass-card";
import { SectionHeader } from "@/components/dashboard/section-header";

export default function SettingsPage() {
  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-2 pt-1">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">Settings</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Workspace preferences and account controls.</p>
      </header>

      <GlassCard>
        <SectionHeader title="Workspace" subtitle="Settings UI placeholder for upcoming tickets." />
        <p className="text-sm text-zinc-600 dark:text-zinc-300">
          This section is ready for future settings modules (notifications, channels, and automation rules).
        </p>
      </GlassCard>
    </div>
  );
}
