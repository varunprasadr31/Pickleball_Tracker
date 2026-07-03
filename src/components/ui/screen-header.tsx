import { cn } from "@/lib/utils";

export function ScreenHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
  tone = "default",
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  className?: string;
  tone?: "default" | "inverse";
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div>
        {eyebrow ? (
          <p
            className={cn(
              "mb-1 text-xs font-semibold uppercase tracking-[0.28em]",
              tone === "inverse" ? "text-white/72" : "text-[color:var(--accent)]",
            )}
          >
            {eyebrow}
          </p>
        ) : null}
        <h1
          className={cn(
            "font-display text-[2rem] font-semibold leading-tight",
            tone === "inverse" ? "text-white" : "text-slate-900",
          )}
        >
          {title}
        </h1>
        <p
          className={cn(
            "mt-2 max-w-sm text-sm leading-6",
            tone === "inverse"
              ? "text-white/78"
              : "text-[color:var(--ink-soft)]",
          )}
        >
          {subtitle}
        </p>
      </div>
      {actions}
    </div>
  );
}
