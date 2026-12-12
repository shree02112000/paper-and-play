"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, useAuth, useToast } from "./providers";
import { Art, Spinner } from "./ui";
import type { PublicUser } from "@/lib/types";

const ERR: Record<string, string> = { google_not_configured: "Google sign-in isn't set up on this server yet — please use email.", google_failed: "Google sign-in didn't complete. Please try again.", suspended: "This account is suspended." };

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const sp = useSearchParams();
  const next = sp.get("next")?.startsWith("/") ? sp.get("next")! : "/account";
  const { setUser, googleEnabled } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", password: "", parentConsent: false, newsletter: true });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(ERR[sp.get("error") ?? ""] ?? "");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const r = await api<{ user: PublicUser }>(`/api/auth/${mode}`, { method: "POST", json: mode === "login" ? { email: f.email, password: f.password } : f });
      setUser(r.user); toast(mode === "login" ? `Welcome back, ${r.user.name.split(" ")[0]}! 👋` : "Account created — let's get creative! 🎉");
      router.push(r.user.role === "admin" && next === "/account" ? "/admin" : next); router.refresh();
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };
  return (
    <div className="container-x grid min-h-[70vh] items-center gap-10 py-10 lg:grid-cols-2">
      <div className="hidden lg:block">
        <div className="relative mx-auto aspect-square max-w-md rounded-full bg-pink-100">
          <Art name="owl" className="absolute left-[18%] top-[14%] w-[45%] animate-float" /><Art name="star" className="absolute right-[12%] top-[20%] w-[20%] animate-wiggle" /><Art name="bunny" className="absolute bottom-[10%] right-[20%] w-[34%]" />
        </div>
        <p className="mt-6 text-center font-display text-2xl font-bold">A grown-up space for little creators</p>
        <p className="text-center text-ink-soft">Accounts are for parents, guardians &amp; teachers. Kids create alongside you.</p>
      </div>
      <form onSubmit={submit} className="card mx-auto w-full max-w-md space-y-4 p-8">
        <h1 className="font-display text-3xl font-bold">{mode === "login" ? "Welcome back 👋" : "Create a parent account"}</h1>
        {error && <p role="alert" className="rounded-2xl bg-pink-50 p-3 text-sm font-semibold text-pink-500">{error}</p>}
        <a href={googleEnabled ? "/api/auth/google" : undefined} onClick={(e) => { if (!googleEnabled) { e.preventDefault(); setError(ERR.google_not_configured); } }} className="btn-ghost w-full cursor-pointer">
          <svg viewBox="0 0 48 48" className="h-5 w-5"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
          Continue with Google
        </a>
        <div className="flex items-center gap-3 text-xs font-semibold text-ink-mute"><span className="h-px flex-1 bg-lav-100" />or with email<span className="h-px flex-1 bg-lav-100" /></div>
        {mode === "register" && <label className="block"><span className="label">Your name</span><input className="input" required minLength={2} maxLength={60} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>}
        <label className="block"><span className="label">Email</span><input className="input" type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label className="block"><span className="label">Password</span><input className="input" type="password" required minLength={mode === "register" ? 8 : 1} autoComplete={mode === "login" ? "current-password" : "new-password"} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />{mode === "register" && <span className="mt-1 block text-xs text-ink-mute">At least 8 characters.</span>}</label>
        {mode === "register" && (<>
          <label className="flex items-start gap-2 text-sm text-ink-soft"><input type="checkbox" required className="mt-0.5 h-4 w-4 accent-lav-500" checked={f.parentConsent} onChange={(e) => setF({ ...f, parentConsent: e.target.checked })} /> I&apos;m a parent, guardian or educator aged 18+ and agree to the <Link href="/privacy" className="font-semibold text-lav-500 underline">privacy &amp; child-safety policy</Link>.</label>
          <label className="flex items-start gap-2 text-sm text-ink-soft"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-lav-500" checked={f.newsletter} onChange={(e) => setF({ ...f, newsletter: e.target.checked })} /> Send me free printables (optional)</label>
        </>)}
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <Spinner /> : mode === "login" ? "Sign in" : "Create account"}</button>
        <p className="text-center text-sm text-ink-soft">{mode === "login" ? <>New here? <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-semibold text-pink-500">Create a free account</Link></> : <>Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-pink-500">Sign in</Link></>}</p>
      </form>
    </div>
  );
}
