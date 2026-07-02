import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  const formData = await req.formData();
  const key = String(formData.get("key") ?? "");
  const adminKey = process.env.ADMIN_API_KEY ?? "";

  const valid =
    adminKey.length > 0 &&
    key.length === adminKey.length &&
    crypto.timingSafeEqual(Buffer.from(key), Buffer.from(adminKey));

  if (!valid) {
    return NextResponse.redirect(new URL("/admin/login?error=1", req.url));
  }

  const res = NextResponse.redirect(new URL("/admin", req.url));
  res.cookies.set("admin_token", adminKey, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8-hour session
    path: "/",
  });
  return res;
}
