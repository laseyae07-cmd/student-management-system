"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { LogoutButton } from "@/components/logout-button";

type MeResponse = {
  user: {
    email: string;
    student: { studentNo: string; firstName: string; lastName: string } | null;
  };
};

export default function StudentHome() {
  const [me, setMe] = useState<MeResponse["user"] | null>(null);

  useEffect(() => {
    apiFetch<MeResponse>("/api/auth/me")
      .then((data) => setMe(data.user))
      .catch(() => {});
  }, []);

  return (
    <main className="mx-auto max-w-4xl p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Welcome{me?.student ? `, ${me.student.firstName}` : ""}
        </h1>
        <LogoutButton />
      </div>
      <p className="mt-4 text-gray-600">
        {me ? `${me.email} · ${me.student?.studentNo ?? ""}` : "Loading..."}
      </p>
      <p className="mt-2 text-gray-600">Your profile and courses come in a later step.</p>
    </main>
  );
}