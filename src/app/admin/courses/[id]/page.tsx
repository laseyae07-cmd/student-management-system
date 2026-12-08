"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { CourseDetail } from "@/lib/types";
import { Card, ErrorMessage, PageHeader, StatusBadge, SuccessMessage, buttonStyles } from "@/components/ui";
import { CourseForm } from "@/components/course-form";

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCourse = useCallback(() => {
    return apiFetch<{ data: CourseDetail }>(`/api/courses/${id}`)
      .then((r) => setCourse(r.data))
      .catch((err) => {
        if (err instanceof ApiClientError && err.status === 404) setNotFound(true);
        else setError(errorMessage(err));
      });
  }, [id]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  async function handleRemoveEnrollment(enrollmentId: string) {
    if (!window.confirm("Remove this student from the course?")) return;
    setError("");
    setSuccess("");
    try {
      await apiFetch(`/api/enrollments/${enrollmentId}`, { method: "DELETE" });
      setSuccess("Student removed from the course.");
      await loadCourse();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this course? This can't be undone.")) return;
    setError("");
    try {
      await apiFetch(`/api/courses/${id}`, { method: "DELETE" });
      router.push("/admin/courses");
    } catch (err) {
      setError(errorMessage(err)); // e.g. "This course has 3 enrolled students..."
    }
  }

  if (notFound) {
    return (
      <div>
        <PageHeader title="Course not found" />
        <Link href="/admin/courses" className={buttonStyles.link}>
          Back to courses
        </Link>
      </div>
    );
  }

  if (!course) {
    return error ? <ErrorMessage message={error} /> : <p className="text-gray-500">Loading...</p>;
  }

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title={`${course.code} · ${course.title}`}
        subtitle={`${course.enrollments.length} of ${course.capacity} places taken · ${course.credits} credits`}
        action={
          <div className="flex gap-2">
            <Link href="/admin/courses" className={buttonStyles.secondary}>
              Back
            </Link>
            <button onClick={handleDelete} className={buttonStyles.danger}>
              Delete course
            </button>
          </div>
        }
      />

      <ErrorMessage message={error} />
      <SuccessMessage message={success} />

      <Card title="Enrolled students">
        {course.enrollments.length === 0 ? (
          <p className="text-sm text-gray-500">
            No students yet. Enroll students from their own page (Students → choose a student).
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {course.enrollments.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span>
                  <Link href={`/admin/students/${e.student.id}`} className="font-medium text-blue-600 hover:underline">
                    {e.student.firstName} {e.student.lastName}
                  </Link>{" "}
                  <span className="text-gray-500">{e.student.studentNo}</span>
                </span>
                <button onClick={() => handleRemoveEnrollment(e.id)} className="text-sm text-red-600 hover:underline">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Course details">
        <div className="mb-4">
          <StatusBadge status={course.status} />
        </div>
        <CourseForm
          key={course.id}
          course={course}
          onSaved={(updated) => {
            setCourse({ ...course, ...updated });
            setSuccess("Changes saved.");
          }}
        />
      </Card>
    </div>
  );
}
