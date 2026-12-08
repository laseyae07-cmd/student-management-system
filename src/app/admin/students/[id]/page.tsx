"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { CourseListItem, Paginated, StudentDetail } from "@/lib/types";
import {
  Card,
  ErrorMessage,
  PageHeader,
  Select,
  StatusBadge,
  SuccessMessage,
  buttonStyles,
} from "@/components/ui";
import { StudentForm } from "@/components/student-form";

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadStudent = useCallback(() => {
    return apiFetch<{ data: StudentDetail }>(`/api/students/${id}`)
      .then((r) => setStudent(r.data))
      .catch((err) => {
        if (err instanceof ApiClientError && err.status === 404) setNotFound(true);
        else setError(errorMessage(err));
      });
  }, [id]);

  useEffect(() => {
    loadStudent();
    apiFetch<Paginated<CourseListItem>>("/api/courses?status=ACTIVE&pageSize=100")
      .then((r) => setCourses(r.data))
      .catch(() => {});
  }, [loadStudent]);

  async function handleEnroll() {
    if (!selectedCourse) return;
    setError("");
    setSuccess("");
    try {
      await apiFetch("/api/enrollments", {
        method: "POST",
        body: JSON.stringify({ studentId: id, courseId: selectedCourse }),
      });
      setSelectedCourse("");
      setSuccess("Student enrolled.");
      await loadStudent();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleRemoveEnrollment(enrollmentId: string) {
    if (!window.confirm("Remove this student from the course?")) return;
    setError("");
    setSuccess("");
    try {
      await apiFetch(`/api/enrollments/${enrollmentId}`, { method: "DELETE" });
      setSuccess("Removed from the course.");
      await loadStudent();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this student and their login? This can't be undone.")) return;
    try {
      await apiFetch(`/api/students/${id}`, { method: "DELETE" });
      router.push("/admin/students");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (notFound) {
    return (
      <div>
        <PageHeader title="Student not found" />
        <Link href="/admin/students" className={buttonStyles.link}>
          Back to students
        </Link>
      </div>
    );
  }

  if (!student) {
    return error ? <ErrorMessage message={error} /> : <p className="text-gray-500">Loading...</p>;
  }

  const enrolledIds = new Set(student.enrollments.map((e) => e.course.id));
  const availableCourses = courses.filter((c) => !enrolledIds.has(c.id));

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title={`${student.firstName} ${student.lastName}`}
        subtitle={`${student.studentNo} · ${student.email}`}
        action={
          <div className="flex gap-2">
            <Link href="/admin/students" className={buttonStyles.secondary}>
              Back
            </Link>
            <button onClick={handleDelete} className={buttonStyles.danger}>
              Delete student
            </button>
          </div>
        }
      />

      <ErrorMessage message={error} />
      <SuccessMessage message={success} />

      <Card title="Courses">
        {student.enrollments.length === 0 ? (
          <p className="text-sm text-gray-500">Not enrolled in any courses yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {student.enrollments.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span>
                  <Link href={`/admin/courses/${e.course.id}`} className="font-medium text-blue-600 hover:underline">
                    {e.course.code} · {e.course.title}
                  </Link>{" "}
                  <span className="text-gray-500">({e.course.credits} credits)</span>{" "}
                  <StatusBadge status={e.course.status} />
                </span>
                <button onClick={() => handleRemoveEnrollment(e.id)} className="text-sm text-red-600 hover:underline">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Select
            aria-label="Course to enroll in"
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="mt-0"
          >
            <option value="">Choose a course to enroll in...</option>
            {availableCourses.map((c) => (
              <option key={c.id} value={c.id} disabled={c.enrollmentCount >= c.capacity}>
                {c.code} · {c.title} ({c.enrollmentCount}/{c.capacity}
                {c.enrollmentCount >= c.capacity ? ", full" : ""})
              </option>
            ))}
          </Select>
          <button onClick={handleEnroll} disabled={!selectedCourse} className={buttonStyles.primary}>
            Enroll
          </button>
        </div>
      </Card>

      <Card title="Profile">
        <div className="mb-4">
          <StatusBadge status={student.status} />
        </div>
        <StudentForm
          key={student.id}
          student={student}
          onSaved={(updated) => {
            setStudent({ ...student, ...updated });
            setSuccess("Changes saved.");
          }}
        />
      </Card>
    </div>
  );
}
