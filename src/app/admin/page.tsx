"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { LogoutButton } from "@/components/logout-button";

type MeResponse = { user: { email: string; role: string } };

export default function AdminHome() {
  const [email, setEmail] = useState("");

  useEffect(() => {
    apiFetch<MeResponse>("/api/auth/me")
      .then((data) => setEmail(data.user.email))
      .catch(() => {});
  }, []);

  return (
    <main className="mx-auto max-w-4xl p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin dashboard</h1>
        <LogoutButton />
      </div>
      <p className="mt-4 text-gray-600">Logged in as {email || "..."}</p>
      <p className="mt-2 text-gray-600">Student and course management comes in Step 3.</p>
    </main>
  );
}