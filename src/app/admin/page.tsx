"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { BookOpen, BookPlus, GraduationCap, Library, UserPlus, Users } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { Stats } from "@/lib/types";
import { Avatar, CapacityMeter, Card, CodeChip, ErrorMessage, IdText, PageHeader, buttonStyles } from "@/components/ui";

function Stat({ icon, label, value, note }: { icon: ReactNode; label: string; value: number | string; note?: string }) {
  return (
    <div className="bg-white p-5">
      <div className="flex items-center gap-2 text-sm text-muted">
        <span className="text-brand-600">{icon}</span>
        {label}
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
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

  const average = stats && stats.totalStudents ? (stats.totalEnrollments / stats.totalStudents).toFixed(1) : "0";

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Students, courses and enrollments at a glance."
        action={
          <>
            <Link href="/admin/courses/new" className={buttonStyles.secondary}>
              <BookPlus className="size-4" aria-hidden />
              Add course
            </Link>
            <Link href="/admin/students/new" className={buttonStyles.primary}>
              <UserPlus className="size-4" aria-hidden />
              Add student
            </Link>
          </>
        }
      />
      <ErrorMessage message={error} />

      {!stats && !error && <p className="text-muted">Loading...</p>}

      {stats && (
        <div className="space-y-6">
          {/* One strip divided into four parts (the 1px gaps show the border colour behind) */}
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4">
            <Stat icon={<Users className="size-4" />} label="Students" value={stats.totalStudents} note={`${stats.activeStudents} active`} />
            <Stat icon={<BookOpen className="size-4" />} label="Courses" value={stats.totalCourses} note={`${stats.activeCourses} open for enrollment`} />
            <Stat icon={<Library className="size-4" />} label="Enrollments" value={stats.totalEnrollments} />
            <Stat icon={<GraduationCap className="size-4" />} label="Courses per student" value={average} note="on average" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card
              title="Newest students"
              action={
                <Link href="/admin/students" className={buttonStyles.link}>
                  View all
                </Link>
              }
            >
              <ul className="-my-2 divide-y divide-line">
                {stats.recentStudents.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 py-2.5">
                    <Avatar name={`${s.firstName} ${s.lastName}`} size="sm" />
                    <Link href={`/admin/students/${s.id}`} className="min-w-0 flex-1 truncate font-medium hover:text-brand-700 hover:underline">
                      {s.firstName} {s.lastName}
                    </Link>
                    <IdText>{s.studentNo}</IdText>
                  </li>
                ))}
              </ul>
            </Card>

            <Card
              title="Most popular courses"
              action={
                <Link href="/admin/courses" className={buttonStyles.link}>
                  View all
                </Link>
              }
            >
              <ul className="space-y-4">
                {stats.topCourses.map((c) => (
                  <li key={c.id}>
                    <div className="mb-1.5 flex items-center gap-2">
                      <CodeChip code={c.code} />
                      <Link href={`/admin/courses/${c.id}`} className="truncate text-sm font-medium hover:text-brand-700 hover:underline">
                        {c.title}
                      </Link>
                    </div>
                    <CapacityMeter taken={c.enrollmentCount} capacity={c.capacity} />
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
