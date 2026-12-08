"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Search, UserPlus, Users } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { CourseListItem, Paginated, StudentListItem } from "@/lib/types";
import {
  Avatar,
  EmptyState,
  ErrorMessage,
  IdText,
  Input,
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  buttonStyles,
  tableStyles,
} from "@/components/ui";

export default function StudentsPage() {
  const [searchText, setSearchText] = useState(""); // what's typed in the box
  const [search, setSearch] = useState(""); // what we actually searched for
  const [status, setStatus] = useState("");
  const [courseId, setCourseId] = useState("");
  const [page, setPage] = useState(1);

  const [result, setResult] = useState<Paginated<StudentListItem> | null>(null);
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [error, setError] = useState("");

  // Courses for the "filter by course" dropdown (loaded once)
  useEffect(() => {
    apiFetch<Paginated<CourseListItem>>("/api/courses?pageSize=100")
      .then((r) => setCourses(r.data))
      .catch(() => {});
  }, []);

  // Load students again whenever the search, a filter or the page changes
  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: "10" });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (courseId) params.set("courseId", courseId);

    apiFetch<Paginated<StudentListItem>>(`/api/students?${params}`)
      .then((r) => {
        setResult(r);
        setError("");
      })
      .catch((err) => setError(errorMessage(err)));
  }, [search, status, courseId, page]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchText.trim());
    setPage(1);
  }

  return (
    <div>
      <PageHeader
        title="Students"
        description={result ? `${result.meta.total} ${result.meta.total === 1 ? "student" : "students"}` : undefined}
        action={
          <Link href="/admin/students/new" className={buttonStyles.primary}>
            <UserPlus className="size-4" aria-hidden />
            Add student
          </Link>
        }
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search by name, student number or email"
              aria-label="Search students"
              className="pl-9"
            />
          </div>
          <button type="submit" className={buttonStyles.secondary}>
            Search
          </button>
        </form>
        <Select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="md:w-40"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="GRADUATED">Graduated</option>
        </Select>
        <Select
          aria-label="Filter by course"
          value={courseId}
          onChange={(e) => {
            setCourseId(e.target.value);
            setPage(1);
          }}
          className="md:w-60"
        >
          <option value="">All courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} {c.title}
            </option>
          ))}
        </Select>
      </div>

      <ErrorMessage message={error} />

      {!result && !error && <p className="text-muted">Loading...</p>}

      {result && (
        <>
          <div className={tableStyles.wrapper}>
            {result.data.length === 0 ? (
              <EmptyState icon={<Users className="size-5" />} title="No students found">
                Try a different search or clear the filters.
              </EmptyState>
            ) : (
              <table className={tableStyles.table}>
                <thead className={tableStyles.head}>
                  <tr>
                    <th className={tableStyles.th}>Student</th>
                    <th className={tableStyles.th}>Student no.</th>
                    <th className={`${tableStyles.th} hidden sm:table-cell`}>Courses</th>
                    <th className={tableStyles.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((s) => (
                    <tr key={s.id} className={tableStyles.row}>
                      <td className={tableStyles.td}>
                        <div className="flex items-center gap-3">
                          <Avatar name={`${s.firstName} ${s.lastName}`} />
                          <div className="min-w-0">
                            <Link
                              href={`/admin/students/${s.id}`}
                              className="font-medium whitespace-nowrap hover:text-brand-700 hover:underline"
                            >
                              {s.firstName} {s.lastName}
                            </Link>
                            <p className="truncate text-xs text-muted">{s.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className={`${tableStyles.td} whitespace-nowrap`}>
                        <IdText>{s.studentNo}</IdText>
                      </td>
                      <td className={`${tableStyles.td} hidden sm:table-cell`}>{s.enrollmentCount}</td>
                      <td className={tableStyles.td}>
                        <StatusBadge status={s.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <Pagination meta={result.meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
