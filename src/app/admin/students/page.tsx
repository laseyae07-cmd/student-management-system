"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { CourseListItem, Paginated, StudentListItem } from "@/lib/types";
import { ErrorMessage, Input, PageHeader, Pagination, Select, StatusBadge, buttonStyles } from "@/components/ui";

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
        action={
          <Link href="/admin/students/new" className={buttonStyles.primary}>
            Add student
          </Link>
        }
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <Input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search by name, student no. or email"
            aria-label="Search students"
            className="mt-0"
          />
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
          className="mt-0 md:w-40"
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
          className="mt-0 md:w-56"
        >
          <option value="">All courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} · {c.title}
            </option>
          ))}
        </Select>
      </div>

      <ErrorMessage message={error} />

      {!result && !error && <p className="text-gray-500">Loading...</p>}

      {result && (
        <>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Student no.</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Courses</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {result.data.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-3 text-gray-500">{s.studentNo}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <Link href={`/admin/students/${s.id}`} className="font-medium text-blue-600 hover:underline">
                        {s.firstName} {s.lastName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{s.email}</td>
                    <td className="px-4 py-3">{s.enrollmentCount}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={s.status} />
                    </td>
                  </tr>
                ))}
                {result.data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      No students match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination meta={result.meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
