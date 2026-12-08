import { ApiClientError } from "@/lib/api-client";

// The API sends field errors as { email: ["Enter a valid email address"] }.
// This turns them into { email: "Enter a valid email address" } for showing under each field.
export function toFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiClientError) || !error.details || typeof error.details !== "object") return {};

  const result: Record<string, string> = {};
  for (const [field, messages] of Object.entries(error.details as Record<string, string[] | undefined>)) {
    if (messages && messages.length > 0) result[field] = messages[0];
  }
  return result;
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong";
}
