import { beforeAll, describe, expect, it } from "vitest";

import { createSessionToken, verifySessionToken } from "./session-token";

const USER = "123e4567-e89b-42d3-a456-426614174000";

beforeAll(() => {
  process.env.SESSION_SECRET = "test-secret-that-is-at-least-32-characters-long!!";
});

describe("session tokens", () => {
  it("round-trips a valid token", () => {
    const token = createSessionToken(USER);
    expect(verifySessionToken(token)).toBe(USER);
  });

  it("rejects a tampered user id", () => {
    const token = createSessionToken(USER);
    const forged = token.replace(USER.slice(0, 4), "9999");
    expect(verifySessionToken(forged)).toBeNull();
  });

  it("rejects a tampered signature", () => {
    const token = createSessionToken(USER);
    const [userId, sig] = token.split(".");
    const bad = `${userId}.${sig.slice(0, -1)}${sig.endsWith("0") ? "1" : "0"}`;
    expect(verifySessionToken(bad)).toBeNull();
  });

  it("rejects an expired token", () => {
    const token = createSessionToken(USER, -60);
    expect(verifySessionToken(token)).toBeNull();
  });

  it("rejects a token with a tampered expiry", () => {
    const token = createSessionToken(USER);
    const forged = token.replace(/\.(\d+)\./, `.${Number.MAX_SAFE_INTEGER}.`);
    expect(verifySessionToken(forged)).toBeNull();
  });

  it("rejects missing or malformed tokens", () => {
    expect(verifySessionToken(undefined)).toBeNull();
    expect(verifySessionToken(null)).toBeNull();
    expect(verifySessionToken("")).toBeNull();
    expect(verifySessionToken("no-dot")).toBeNull();
    expect(verifySessionToken(".onlysig")).toBeNull();
  });
});
