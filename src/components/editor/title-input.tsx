"use client";

export function TitleInput({
  value,
  onChange,
  readOnly,
}: {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}) {
  if (readOnly) {
    return (
      <h1 className="min-w-0 flex-1 truncate font-[family-name:var(--font-lora)] text-[1.7rem] font-semibold leading-tight tracking-tight text-ink">
        {value || "Untitled document"}
      </h1>
    );
  }
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Untitled document"
      maxLength={120}
      title="Click to rename"
      className="min-w-0 flex-1 cursor-text border-b-2 border-line/60 bg-transparent px-1 pb-0.5 font-[family-name:var(--font-lora)] text-[1.7rem] font-semibold leading-tight tracking-tight text-ink outline-none transition-colors placeholder:italic placeholder:text-ink-faint/60 hover:border-accent/50 focus:border-accent"
    />
  );
}
