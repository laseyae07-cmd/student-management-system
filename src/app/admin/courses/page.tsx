"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { CourseListItem, Paginated } from "@/lib/types";
import { ErrorMessage, Input, PageHeader, Pagination, Select, StatusBadge, buttonStyles } from "@/components/ui";

export default function CoursesPage() {
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Paginated<CourseListItem> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: "10" });
    if (search) params.set("search", search);
    if (status) params.set("status", status);

    apiFetch<Paginated<CourseListItem>>(`/api/courses?${params}`)
      .then((r) => {
        setResult(r);
        setError("");
      })
      .catch((err) => setError(errorMessage(err)));
  }, [search, status, page]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchText.trim());
    setPage(1);
  }

  return (
    <div>
      <PageHeader
        title="Courses"
        action={
          <Link href="/admin/courses/new" className={buttonStyles.primary}>
            Add course
          </Link>
        }
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <Input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search by code or title"
            aria-label="Search courses"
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
          <option value="ARCHIVED">Archived</option>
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
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Credits</th>
                  <th className="px-4 py-3 font-medium">Enrolled</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {result.data.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-3 font-medium">{c.code}</td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/courses/${c.id}`} className="font-medium text-blue-600 hover:underline">
                        {c.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{c.credits}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {c.enrollmentCount} / {c.capacity}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                  </tr>
                ))}
                {result.data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      No courses match your search.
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
