"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { BookOpen, BookPlus, Search } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { CourseListItem, Paginated } from "@/lib/types";
import {
  CapacityMeter,
  CodeChip,
  EmptyState,
  ErrorMessage,
  Input,
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  buttonStyles,
  tableStyles,
} from "@/components/ui";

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
        description={result ? `${result.meta.total} ${result.meta.total === 1 ? "course" : "courses"}` : undefined}
        action={
          <Link href="/admin/courses/new" className={buttonStyles.primary}>
            <BookPlus className="size-4" aria-hidden />
            Add course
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
              placeholder="Search by code or title"
              aria-label="Search courses"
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
          <option value="ARCHIVED">Archived</option>
        </Select>
      </div>

      <ErrorMessage message={error} />

      {!result && !error && <p className="text-muted">Loading...</p>}

      {result && (
        <>
          <div className={tableStyles.wrapper}>
            {result.data.length === 0 ? (
              <EmptyState icon={<BookOpen className="size-5" />} title="No courses found">
                Try a different search or clear the filter.
              </EmptyState>
            ) : (
              <table className={tableStyles.table}>
                <thead className={tableStyles.head}>
                  <tr>
                    <th className={tableStyles.th}>Course</th>
                    <th className={`${tableStyles.th} hidden sm:table-cell`}>Credits</th>
                    <th className={tableStyles.th}>Places taken</th>
                    <th className={tableStyles.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((c) => (
                    <tr key={c.id} className={tableStyles.row}>
                      <td className={tableStyles.td}>
                        <div className="flex items-center gap-3">
                          <CodeChip code={c.code} />
                          <Link
                            href={`/admin/courses/${c.id}`}
                            className="font-medium hover:text-brand-700 hover:underline"
                          >
                            {c.title}
                          </Link>
                        </div>
                      </td>
                      <td className={`${tableStyles.td} hidden sm:table-cell`}>{c.credits}</td>
                      <td className={tableStyles.td}>
                        <CapacityMeter taken={c.enrollmentCount} capacity={c.capacity} />
                      </td>
                      <td className={tableStyles.td}>
                        <StatusBadge status={c.status} />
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
