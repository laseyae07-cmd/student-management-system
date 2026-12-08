"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, BookOpen, Mail, Trash2 } from "lucide-react";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { CourseListItem, Paginated, StudentDetail } from "@/lib/types";
import {
  Avatar,
  Card,
  CodeChip,
  EmptyState,
  ErrorMessage,
  IdText,
  PageHeader,
  Select,
  StatusBadge,
  SuccessMessage,
  buttonStyles,
} from "@/components/ui";
import { StudentForm } from "@/components/student-form";

function BackLink() {
  return (
    <Link href="/admin/students" className={`${buttonStyles.link} mb-4 inline-flex items-center gap-1.5`}>
      <ArrowLeft className="size-4" aria-hidden />
      Students
    </Link>
  );
}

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
        <BackLink />
        <PageHeader title="Student not found" description="This student may have been deleted." />
      </div>
    );
  }

  if (!student) {
    return error ? <ErrorMessage message={error} /> : <p className="text-muted">Loading...</p>;
  }

  const fullName = `${student.firstName} ${student.lastName}`;
  const enrolledIds = new Set(student.enrollments.map((e) => e.course.id));
  const availableCourses = courses.filter((c) => !enrolledIds.has(c.id));
  const totalCredits = student.enrollments.reduce((sum, e) => sum + e.course.credits, 0);

  return (
    <div>
      <BackLink />
      <PageHeader
        title={fullName}
        leading={<Avatar name={fullName} size="lg" />}
        meta={
          <>
            <IdText>{student.studentNo}</IdText>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="size-4" aria-hidden />
              {student.email}
            </span>
            <StatusBadge status={student.status} />
          </>
        }
        action={
          <button onClick={handleDelete} className={buttonStyles.danger}>
            <Trash2 className="size-4" aria-hidden />
            Delete student
          </button>
        }
      />

      <div className="mb-6 space-y-3 empty:hidden">
        <ErrorMessage message={error} />
        <SuccessMessage message={success} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card title="Profile">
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

        <div className="lg:col-span-2">
          <Card
            title="Courses"
            action={
              <span className="text-sm text-muted">
                {totalCredits} {totalCredits === 1 ? "credit" : "credits"}
              </span>
            }
          >
            {student.enrollments.length === 0 ? (
              <EmptyState icon={<BookOpen className="size-5" />} title="No courses yet">
                Choose a course below to enroll this student.
              </EmptyState>
            ) : (
              <ul className="-mt-2 divide-y divide-line">
                {student.enrollments.map((e) => (
                  <li key={e.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <CodeChip code={e.course.code} />
                        {e.course.status === "ARCHIVED" && <StatusBadge status="ARCHIVED" />}
                      </div>
                      <Link
                        href={`/admin/courses/${e.course.id}`}
                        className="mt-1 block text-sm font-medium hover:text-brand-700 hover:underline"
                      >
                        {e.course.title}
                      </Link>
                      <p className="text-xs text-muted">{e.course.credits} credits</p>
                    </div>
                    <button
                      onClick={() => handleRemoveEnrollment(e.id)}
                      className="shrink-0 text-sm font-medium text-red-700 hover:underline"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 border-t border-line pt-4">
              <Select
                aria-label="Course to enroll in"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
               
              >
                <option value="">Choose a course to enroll in</option>
                {availableCourses.map((c) => (
                  <option key={c.id} value={c.id} disabled={c.enrollmentCount >= c.capacity}>
                    {c.code} {c.title} ({c.enrollmentCount}/{c.capacity}
                    {c.enrollmentCount >= c.capacity ? ", full" : ""})
                  </option>
                ))}
              </Select>
              <button onClick={handleEnroll} disabled={!selectedCourse} className={`${buttonStyles.primary} mt-3 w-full`}>
                Enroll in course
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
