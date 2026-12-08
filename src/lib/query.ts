import type { NextRequest } from "next/server";

// Turn "?search=ana&status=&page=2" into { search: "ana", page: "2" } (empty values are dropped)
export function getQuery(req: NextRequest) {
  return Object.fromEntries(
    [...req.nextUrl.searchParams.entries()].filter(([, value]) => value.trim() !== ""),
  );
}

export function paginationMeta(page: number, pageSize: number, total: number) {
  return { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}