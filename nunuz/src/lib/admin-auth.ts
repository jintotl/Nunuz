import "server-only";
import { NextResponse } from "next/server";
import crypto from "crypto";

/**
 * Lightweight admin guard.
 * Pass the request and it either returns null (authorized) or a 401 Response.
 *
 * Two auth modes are supported:
 *  1. Bearer token via Authorization header  → used by API routes & programmatic clients
 *  2. Cookie `admin_token` set by /admin login form → used by the browser admin UI
 *
 * Replace with full NextAuth / Clerk integration when multi-user admin is needed.
 */
export function adminGuardResponse(req: Request): NextResponse | null {
  const key = process.env.ADMIN_API_KEY;
  if (!key) {
    console.error("ADMIN_API_KEY is not set");
    return NextResponse.json({ error: "Admin not configured" }, { status: 503 });
  }

  // Check Authorization: Bearer <key>
  const auth = req.headers.get("authorization") ?? "";
  const bearer = auth.replace(/^Bearer\s+/i, "");
  if (bearer.length > 0) {
    if (bearer.length === key.length && crypto.timingSafeEqual(Buffer.from(bearer), Buffer.from(key))) {
      return null; // authorized
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Check cookie (browser UI)
  const cookies = req.headers.get("cookie") ?? "";
  const match = cookies.match(/(?:^|;\s*)admin_token=([^;]+)/);
  const token = match ? decodeURIComponent(match[1]) : "";
  if (token.length === key.length && crypto.timingSafeEqual(Buffer.from(token), Buffer.from(key))) {
    return null; // authorized
  }

  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

/** Shared helper – throws if the env key is missing or request is unauthorized. */
export function requireAdminKey(req: Request): void {
  const guard = adminGuardResponse(req);
  if (guard) throw Object.assign(new Error("Unauthorized"), { status: 401 });
}
