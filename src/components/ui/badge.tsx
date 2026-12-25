import type { ReactNode } from "react";

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "green" }) {
  const tones = {
    neutral: "bg-[#efeadd] text-ink-soft",
    accent: "bg-accent-soft text-accent-ink",
    green: "bg-[#e4f0e6] text-saved",
  } as const;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}
