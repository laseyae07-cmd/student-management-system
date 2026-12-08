// Used by pages in the browser to call our API.
// If the access token has expired (401), it refreshes once and tries again.

export class ApiClientError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

let refreshInProgress: Promise<boolean> | null = null;

// If several requests fail at the same time, they all share ONE refresh call
function refreshSession() {
  if (!refreshInProgress) {
    refreshInProgress = fetch("/api/auth/refresh", { method: "POST" })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshInProgress = null;
      });
  }
  return refreshInProgress;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const send = () =>
    fetch(path, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers as Record<string, string>) },
    });

  let res = await send();

  if (res.status === 401 && path !== "/api/auth/login" && path !== "/api/auth/refresh") {
    const refreshed = await refreshSession();
    if (!refreshed) {
      // A full page load (not router.push), so no old data stays on screen after the session ends
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/login";
      throw new ApiClientError(401, "Your session has expired");
    }
    res = await send();
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiClientError(res.status, data?.error?.message ?? "Request failed", data?.error?.details);
  }
  return data as T;
}