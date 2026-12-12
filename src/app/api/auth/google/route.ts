import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const id = process.env.GOOGLE_CLIENT_ID;
  const base = process.env.APP_URL || new URL(req.url).origin;
  if (!id) return NextResponse.redirect(`${base}/login?error=google_not_configured`);
  const state = crypto.randomBytes(16).toString("hex");
  (await cookies()).set("kcw_oauth_state", state, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 600, secure: process.env.NODE_ENV === "production" });
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  u.searchParams.set("client_id", id);
  u.searchParams.set("redirect_uri", `${base}/api/auth/google/callback`);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", "openid email profile");
  u.searchParams.set("state", state);
  u.searchParams.set("prompt", "select_account");
  return NextResponse.redirect(u.toString());
}
