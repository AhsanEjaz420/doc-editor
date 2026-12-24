import { describe, expect, it } from "vitest";

import { can, resolveAccess, type Access } from "./access";

const OWNER = "user-owner";
const OTHER = "user-other";

describe("resolveAccess", () => {
  it("returns owner when userId matches ownerId, ignoring share rows", () => {
    expect(resolveAccess(OWNER, "viewer", OWNER)).toBe("owner");
    expect(resolveAccess(OWNER, null, OWNER)).toBe("owner");
  });

  it("returns the share role for non-owners", () => {
    expect(resolveAccess(OWNER, "editor", OTHER)).toBe("editor");
    expect(resolveAccess(OWNER, "viewer", OTHER)).toBe("viewer");
  });

  it("returns null when there is no share", () => {
    expect(resolveAccess(OWNER, null, OTHER)).toBeNull();
    expect(resolveAccess(OWNER, undefined, OTHER)).toBeNull();
  });
});

describe("can", () => {
  const matrix: Record<Access, Partial<Record<string, boolean>>> = {
    owner: { read: true, write: true, share: true, delete: true },
    editor: { read: true, write: true, share: false, delete: false },
    viewer: { read: true, write: false, share: false, delete: false },
  };

  for (const [access, expected] of Object.entries(matrix) as [Access, Record<string, boolean>][]) {
    it(`${access} has exactly the expected permissions`, () => {
      for (const action of ["read", "write", "share", "delete"] as const) {
        expect(can(access, action)).toBe(expected[action] ?? false);
      }
    });
  }
});
