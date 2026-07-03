import { cn } from "@/lib/utils";
import { Panel } from "@/components/ui/panel";

export function MetricCard({
  label,
  value,
  helper,
  tone = "accent",
}: {
  label: string;
  value: string;
  helper: string;
  tone?: "accent" | "warning" | "neutral";
}) {
  return (
    <Panel className="flex-1 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink-soft)]">
        {label}
      </p>
      <p
        className={cn(
          "mt-3 font-display text-3xl font-semibold",
          tone === "warning"
            ? "text-[color:var(--warning)]"
            : tone === "neutral"
              ? "text-slate-900"
              : "text-[color:var(--accent)]",
        )}
      >
        {value}
      </p>
      <p className="mt-2 text-sm leading-6 text-[color:var(--ink-soft)]">{helper}</p>
    </Panel>
  );
}
