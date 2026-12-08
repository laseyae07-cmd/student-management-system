"use client";

import { useEffect, useState } from "react";
import { BookOpen, Mail } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { MyEnrollment, Student } from "@/lib/types";
import { Avatar, Card, CodeChip, EmptyState, ErrorMessage, IdText, PageHeader, StatusBadge } from "@/components/ui";
import { MyProfileForm } from "@/components/my-profile-form";
import { ChangePasswordForm } from "@/components/change-password-form";

export default function StudentHome() {
  const [profile, setProfile] = useState<Student | null>(null);
  const [courses, setCourses] = useState<MyEnrollment[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ data: Student }>("/api/me/profile")
      .then((r) => setProfile(r.data))
      .catch((err) => setError(errorMessage(err)));
    apiFetch<{ data: MyEnrollment[] }>("/api/me/courses")
      .then((r) => setCourses(r.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (!profile) {
    return error ? <ErrorMessage message={error} /> : <p className="text-muted">Loading...</p>;
  }

  const totalCredits = (courses ?? []).reduce((sum, e) => sum + e.course.credits, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Hello, ${profile.firstName}`}
        leading={<Avatar name={`${profile.firstName} ${profile.lastName}`} size="lg" />}
        meta={
          <>
            <IdText>{profile.studentNo}</IdText>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="size-4" aria-hidden />
              {profile.email}
            </span>
            <StatusBadge status={profile.status} />
          </>
        }
      />

      <ErrorMessage message={error} />

      <Card
        title="My courses"
        action={
          courses && courses.length > 0 ? (
            <span className="text-sm text-muted">
              {courses.length} {courses.length === 1 ? "course" : "courses"}, {totalCredits} credits
            </span>
          ) : undefined
        }
      >
        {!courses && <p className="text-sm text-muted">Loading...</p>}
        {courses && courses.length === 0 && (
          <EmptyState icon={<BookOpen className="size-5" />} title="You aren't enrolled in any courses yet">
            Your courses will appear here once the administrator enrolls you.
          </EmptyState>
        )}
        {courses && courses.length > 0 && (
          <ul className="-my-2 divide-y divide-line">
            {courses.map((e) => (
              <li key={e.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <CodeChip code={e.course.code} />
                    <span className="font-medium">{e.course.title}</span>
                  </div>
                  {e.course.description && <p className="mt-1 text-sm text-muted">{e.course.description}</p>}
                </div>
                <div className="flex items-center gap-4 text-sm text-muted">
                  <span>{e.course.credits} credits</span>
                  <span>Enrolled {new Date(e.enrolledAt).toLocaleDateString()}</span>
                  {e.course.status === "ARCHIVED" && <StatusBadge status="ARCHIVED" />}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card title="My profile">
            <MyProfileForm student={profile} onSaved={setProfile} />
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Card title="Change password">
            <ChangePasswordForm />
          </Card>
        </div>
      </div>
    </div>
  );
}
