import crypto from "node:crypto";

/**
 * Session tokens are `userId.expiry.hmacSHA256(userId.expiry)`. The cookie
 * cannot be forged by editing it: any tampering fails the signature check,
 * and the embedded expiry is enforced server-side (cookie maxAge alone is
 * only a browser hint). Auth is mocked (seeded accounts, no passwords) —
 * this only proves the cookie is genuine and unexpired.
 */
const THIRTY_DAYS_SECONDS = 60 * 60 * 24 * 30;

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error("SESSION_SECRET must be set to 32+ random characters.");
  }
  return s;
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", secret()).update(payload).digest("hex");
}

export function createSessionToken(
  userId: string,
  ttlSeconds: number = THIRTY_DAYS_SECONDS,
): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${userId}.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const lastDot = token.lastIndexOf(".");
  if (lastDot <= 0) return null;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);

  const firstDot = payload.indexOf(".");
  if (firstDot <= 0) return null;
  const userId = payload.slice(0, firstDot);
  const exp = Number(payload.slice(firstDot + 1));
  if (!Number.isFinite(exp) || exp * 1000 <= Date.now()) return null;

  const expected = Buffer.from(sign(payload), "utf8");
  const actual = Buffer.from(sig, "utf8");
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    return null;
  }
  return userId;
}
