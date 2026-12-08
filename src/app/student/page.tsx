"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { MyEnrollment, Student } from "@/lib/types";
import { Card, ErrorMessage, PageHeader, StatusBadge } from "@/components/ui";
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
    return error ? <ErrorMessage message={error} /> : <p className="text-gray-500">Loading...</p>;
  }

  const totalCredits = (courses ?? []).reduce((sum, e) => sum + e.course.credits, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${profile.firstName}`}
        subtitle={`${profile.studentNo} · ${profile.email}`}
        action={<StatusBadge status={profile.status} />}
      />

      <ErrorMessage message={error} />

      <Card title="My courses">
        {!courses && <p className="text-sm text-gray-500">Loading...</p>}
        {courses && courses.length === 0 && (
          <p className="text-sm text-gray-500">You aren&apos;t enrolled in any courses yet.</p>
        )}
        {courses && courses.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-gray-600">
                  <tr className="border-b border-gray-200">
                    <th className="py-2 pr-4 font-medium">Code</th>
                    <th className="py-2 pr-4 font-medium">Title</th>
                    <th className="py-2 pr-4 font-medium">Credits</th>
                    <th className="py-2 pr-4 font-medium">Enrolled on</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {courses.map((e) => (
                    <tr key={e.id}>
                      <td className="whitespace-nowrap py-2 pr-4 font-medium">{e.course.code}</td>
                      <td className="py-2 pr-4">
                        {e.course.title}
                        {e.course.description && <p className="text-xs text-gray-500">{e.course.description}</p>}
                      </td>
                      <td className="py-2 pr-4">{e.course.credits}</td>
                      <td className="whitespace-nowrap py-2 pr-4">{new Date(e.enrolledAt).toLocaleDateString()}</td>
                      <td className="py-2">
                        <StatusBadge status={e.course.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-gray-600">
              {courses.length} {courses.length === 1 ? "course" : "courses"} · {totalCredits} credits in total
            </p>
          </>
        )}
      </Card>

      <Card title="My profile">
        <MyProfileForm student={profile} onSaved={setProfile} />
      </Card>

      <Card title="Change password">
        <ChangePasswordForm />
      </Card>
    </div>
  );
}
