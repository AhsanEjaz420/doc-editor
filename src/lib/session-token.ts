import crypto from "node:crypto";

/**
 * Session tokens are `userId.hmacSHA256(userId)`. The cookie cannot be forged
 * by editing it: any tampering fails the signature check. Auth is mocked
 * (seeded accounts, no passwords) — this only proves the cookie is genuine.
 */
function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error("SESSION_SECRET must be set to 32+ random characters.");
  }
  return s;
}

function sign(userId: string): string {
  return crypto.createHmac("sha256", secret()).update(userId).digest("hex");
}

export function createSessionToken(userId: string): string {
  return `${userId}.${sign(userId)}`;
}

export function verifySessionToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const userId = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = Buffer.from(sign(userId), "utf8");
  const actual = Buffer.from(sig, "utf8");
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    return null;
  }
  return userId;
}
