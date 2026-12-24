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
    return <h1 className="min-w-0 flex-1 truncate text-xl font-semibold text-zinc-900">{value || "Untitled document"}</h1>;
  }
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Untitled document"
      maxLength={120}
      className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 text-xl font-semibold text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 hover:border-zinc-200 focus:border-zinc-300 focus:bg-white"
    />
  );
}
