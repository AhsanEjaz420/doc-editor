"use client";

import type { ReactNode } from "react";

/**
 * Square icon button with a hover tooltip that can show a keyboard
 * shortcut hint. Keeps `title`/`aria-label` identical so tests and
 * screen readers see the same name.
 */
export function IconButton({
  label,
  shortcut,
  onClick,
  active,
  disabled,
  children,
  className = "",
}: {
  label: string;
  shortcut?: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={shortcut ? `${label} (${shortcut})` : label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`group relative flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-150 disabled:opacity-40 ${
        active
          ? "bg-accent-soft text-accent-ink"
          : "text-ink-soft hover:bg-[#efeadd] hover:text-ink"
      } ${className}`}
    >
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full z-30 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11px] font-medium text-paper opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100"
      >
        {label}
        {shortcut ? <kbd className="ml-1.5 rounded bg-white/15 px-1 font-sans tracking-wider text-[10px]">{shortcut}</kbd> : null}
      </span>
    </button>
  );
}
