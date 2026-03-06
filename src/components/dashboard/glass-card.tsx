import { ReactNode } from "react";

type GlassCardProps = {
  children: ReactNode;
  className?: string;
};

export function GlassCard({ children, className }: GlassCardProps) {
  return (
    <section
      className={[
        "rounded-2xl border border-zinc-200/70 bg-white/75 p-6 shadow-[0_20px_45px_-35px_rgba(15,23,42,0.25)] backdrop-blur-md dark:border-white/10 dark:bg-white/7 dark:shadow-[0_10px_30px_rgba(0,0,0,0.25)]",
        className ?? "",
      ].join(" ")}
    >
      {children}
    </section>
  );
}
