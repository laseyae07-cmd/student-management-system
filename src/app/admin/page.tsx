"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { Stats } from "@/lib/types";
import { Card, ErrorMessage, PageHeader } from "@/components/ui";

function StatCard({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
      {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ data: Stats }>("/api/admin/stats")
      .then((result) => setStats(result.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="An overview of students, courses and enrollments" />
      <ErrorMessage message={error} />

      {!stats && !error && <p className="text-gray-500">Loading...</p>}

      {stats && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Students" value={stats.totalStudents} note={`${stats.activeStudents} active`} />
            <StatCard label="Courses" value={stats.totalCourses} note={`${stats.activeCourses} active`} />
            <StatCard label="Enrollments" value={stats.totalEnrollments} />
            <StatCard
              label="Avg. courses per student"
              value={stats.totalStudents ? Math.round((stats.totalEnrollments / stats.totalStudents) * 10) / 10 : 0}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Newest students">
              <ul className="divide-y divide-gray-100">
                {stats.recentStudents.map((s) => (
                  <li key={s.id} className="flex items-center justify-between py-2 text-sm">
                    <Link href={`/admin/students/${s.id}`} className="font-medium text-blue-600 hover:underline">
                      {s.firstName} {s.lastName}
                    </Link>
                    <span className="text-gray-500">{s.studentNo}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="Most popular courses">
              <ul className="space-y-3">
                {stats.topCourses.map((c) => {
                  const percent = Math.min(100, Math.round((c.enrollmentCount / c.capacity) * 100));
                  return (
                    <li key={c.id} className="text-sm">
                      <div className="flex justify-between">
                        <Link href={`/admin/courses/${c.id}`} className="font-medium text-blue-600 hover:underline">
                          {c.code} · {c.title}
                        </Link>
                        <span className="text-gray-500">
                          {c.enrollmentCount}/{c.capacity}
                        </span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-gray-100">
                        <div className="h-2 rounded-full bg-blue-500" style={{ width: `${percent}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
