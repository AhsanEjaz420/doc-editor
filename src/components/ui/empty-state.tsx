import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
  children?: ReactNode;
}) {
  return (
    <div className="fade-in mt-8 flex flex-col items-center rounded-xl border border-dashed border-line-strong bg-card/60 px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Icon size={20} strokeWidth={1.75} />
      </div>
      <p className="mt-3 text-sm font-medium text-ink">{title}</p>
      {hint ? <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-faint">{hint}</p> : null}
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}
