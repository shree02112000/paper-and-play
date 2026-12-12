import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { decodeJwt } from "jose";
import { db, newId } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const base = process.env.APP_URL || url.origin;
  const jar = await cookies();
  const expected = jar.get("kcw_oauth_state")?.value;
  jar.delete("kcw_oauth_state");
  const code = url.searchParams.get("code");
  if (!code || !expected || url.searchParams.get("state") !== expected) return NextResponse.redirect(`${base}/login?error=google_failed`);
  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, redirect_uri: `${base}/api/auth/google/callback`, grant_type: "authorization_code" }),
    });
    const tok = await res.json();
    if (!res.ok || !tok.id_token) throw new Error("token exchange failed");
    // id_token comes straight from Google's token endpoint over TLS, so decoding without re-verifying the signature is acceptable here
    const claims = decodeJwt(tok.id_token) as { sub: string; email?: string; email_verified?: boolean; name?: string; aud?: string };
    if (claims.aud !== process.env.GOOGLE_CLIENT_ID || !claims.email || !claims.email_verified) throw new Error("bad claims");
    const email = claims.email.toLowerCase();
    let user = db.find("users", (u) => u.googleId === claims.sub) ?? db.find("users", (u) => u.email === email);
    if (user) { if (!user.googleId) user = db.update("users", user.id, { googleId: claims.sub })!; }
    else user = db.insert("users", { id: newId("usr"), email, name: claims.name || email.split("@")[0], googleId: claims.sub, role: "parent", status: "active", wishlist: [], createdAt: new Date().toISOString() });
    if (user.status !== "active") return NextResponse.redirect(`${base}/login?error=suspended`);
    await createSession(user);
    return NextResponse.redirect(`${base}/account`);
  } catch (e) {
    console.error("[google]", e);
    return NextResponse.redirect(`${base}/login?error=google_failed`);
  }
}
