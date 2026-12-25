import { NextResponse } from "next/server";

import { HttpError, isHttpError } from "./errors";
import { getSessionUserId } from "./session";

/**
 * Wraps a route handler with session auth: no valid session → 401 JSON.
 * Thrown HttpErrors map to their status; anything else → 500.
 */
export function withUser<Ctx>(
  handler: (userId: string, req: Request, ctx: Ctx) => Promise<Response>,
) {
  return async (req: Request, ctx: Ctx): Promise<Response> => {
    try {
      const userId = await getSessionUserId();
      if (!userId) {
        return NextResponse.json({ error: "Authentication required." }, { status: 401 });
      }
      return await handler(userId, req, ctx);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}

export function toErrorResponse(error: unknown): Response {
  if (isHttpError(error)) {
    return NextResponse.json(
      { error: error.message, ...(error.details ? { details: error.details } : {}) },
      { status: error.status },
    );
  }
  if (error instanceof Error && error.name === "ZodError") {
    const issues = (error as { issues?: { path: PropertyKey[]; message: string }[] }).issues;
    const details = issues
      ?.slice(0, 5)
      .map((i) => `${i.path.map(String).join(".") || "body"}: ${i.message}`);
    return NextResponse.json({ error: "Invalid request.", details }, { status: 400 });
  }
  console.error(error);
  return NextResponse.json({ error: "Internal server error." }, { status: 500 });
}

export { HttpError };
