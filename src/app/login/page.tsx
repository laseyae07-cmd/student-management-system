"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Brand } from "@/components/brand";
import { RegisterMotif } from "@/components/register-motif";
import { ErrorMessage, Field, Input, buttonStyles } from "@/components/ui";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error?.message ?? "Login failed");
        return;
      }

      // Go back to the page they wanted, or to their home area.
      // Only allow paths on our own site (starting with one "/"), to avoid redirecting to other websites.
      const next = new URLSearchParams(window.location.search).get("next");
      const home = data.user.role === "ADMIN" ? "/admin" : "/student";
      const target = next && next.startsWith("/") && !next.startsWith("//") ? next : home;
      window.location.assign(target);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* Left: the brand panel (only on large screens) */}
      <section className="hidden flex-col justify-between bg-register p-12 text-white lg:flex">
        <Brand dark />
        <div>
          <RegisterMotif />
          <h1 className="mt-10 max-w-md text-4xl leading-tight font-semibold tracking-tight">
            Every student and every course, in one register.
          </h1>
          <p className="mt-4 max-w-md text-white/70">
            Admins manage students, courses and enrollments. Students see their courses and keep their profile up to
            date.
          </p>
        </div>
        <Link href="/docs" className="w-fit text-sm text-white/60 hover:text-white hover:underline">
          API documentation
        </Link>
      </section>

      {/* Right: the sign-in form */}
      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Brand />
          </div>

          <h2 className="text-2xl font-semibold tracking-tight">Sign in</h2>
          <p className="mt-1 text-muted">Use your admin or student account.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <Field label="Email">
              <Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Password">
              <Input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>

            <ErrorMessage message={error} />

            <button type="submit" disabled={loading} className={`${buttonStyles.primary} w-full py-2.5`}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <Link href="/docs" className={`${buttonStyles.link} mt-8 inline-block lg:hidden`}>
            API documentation
          </Link>
        </div>
      </section>
    </main>
  );
}
