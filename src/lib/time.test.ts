import { describe, expect, it } from "vitest";

import { relativeTime } from "./time";

const NOW = new Date("2026-12-25T12:00:00Z");
const at = (msAgo: number) => new Date(NOW.getTime() - msAgo);

describe("relativeTime", () => {
  it("handles recent edits", () => {
    expect(relativeTime(at(10_000), NOW)).toBe("just now");
    expect(relativeTime(at(30 * 60_000), NOW)).toBe("30m ago");
    expect(relativeTime(at(5 * 3_600_000), NOW)).toBe("5h ago");
    expect(relativeTime(at(3 * 86_400_000), NOW)).toBe("3d ago");
  });

  it("falls back to a date for older edits", () => {
    expect(relativeTime(at(30 * 86_400_000), NOW)).toMatch(/2026|Nov|Dec/);
  });
});
