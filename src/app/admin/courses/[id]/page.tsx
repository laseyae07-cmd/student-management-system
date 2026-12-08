"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Trash2, Users } from "lucide-react";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { CourseDetail } from "@/lib/types";
import {
  Avatar,
  CapacityMeter,
  Card,
  CodeChip,
  EmptyState,
  ErrorMessage,
  IdText,
  PageHeader,
  StatusBadge,
  SuccessMessage,
  buttonStyles,
} from "@/components/ui";
import { CourseForm } from "@/components/course-form";

function BackLink() {
  return (
    <Link href="/admin/courses" className={`${buttonStyles.link} mb-4 inline-flex items-center gap-1.5`}>
      <ArrowLeft className="size-4" aria-hidden />
      Courses
    </Link>
  );
}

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
        <BackLink />
        <PageHeader title="Course not found" description="This course may have been deleted." />
      </div>
    );
  }

  if (!course) {
    return error ? <ErrorMessage message={error} /> : <p className="text-muted">Loading...</p>;
  }

  return (
    <div>
      <BackLink />
      <PageHeader
        title={course.title}
        meta={
          <>
            <CodeChip code={course.code} />
            <span>{course.credits} credits</span>
            <StatusBadge status={course.status} />
          </>
        }
        action={
          <button onClick={handleDelete} className={buttonStyles.danger}>
            <Trash2 className="size-4" aria-hidden />
            Delete course
          </button>
        }
      />

      <div className="mb-6 space-y-3 empty:hidden">
        <ErrorMessage message={error} />
        <SuccessMessage message={success} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card title="Course details">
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

        <div className="lg:col-span-2">
          <Card title="Enrolled students">
            <div className="mb-4">
              <CapacityMeter taken={course.enrollments.length} capacity={course.capacity} />
            </div>
            {course.enrollments.length === 0 ? (
              <EmptyState icon={<Users className="size-5" />} title="No students yet">
                Enroll students from their page under Students.
              </EmptyState>
            ) : (
              <ul className="divide-y divide-line border-t border-line">
                {course.enrollments.map((e) => {
                  const name = `${e.student.firstName} ${e.student.lastName}`;
                  return (
                    <li key={e.id} className="flex items-center gap-3 py-2.5">
                      <Avatar name={name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/admin/students/${e.student.id}`}
                          className="block truncate text-sm font-medium hover:text-brand-700 hover:underline"
                        >
                          {name}
                        </Link>
                        <p className="text-xs">
                          <IdText>{e.student.studentNo}</IdText>
                        </p>
                      </div>
                      <button
                        onClick={() => handleRemoveEnrollment(e.id)}
                        className="shrink-0 text-sm font-medium text-red-700 hover:underline"
                      >
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
