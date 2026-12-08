import { NextResponse, type NextRequest } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

// An error we throw on purpose, with the HTTP status code to send back
export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Every error response has the same shape: { error: { code, message, details } }
export function errorResponse(status: number, code: string, message: string, details?: unknown) {
  return NextResponse.json({ error: { code, message, details } }, { status });
}

type RouteContext = { params: Promise<Record<string, string>> };
type RouteHandler = (req: NextRequest, ctx: RouteContext) => Promise<Response>;

// Wrap a route handler so any error becomes a clean JSON response (never a stack trace)
export function withErrorHandling(handler: RouteHandler): RouteHandler {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) {
        return errorResponse(err.status, err.code, err.message, err.details);
      }
      if (err instanceof ZodError) {
        return errorResponse(400, "VALIDATION_ERROR", "Some fields are invalid", err.flatten().fieldErrors);
      }
      if (err instanceof SyntaxError) {
        return errorResponse(400, "INVALID_JSON", "Request body must be valid JSON");
      }
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") return errorResponse(409, "CONFLICT", "A record with this value already exists");
        if (err.code === "P2025") return errorResponse(404, "NOT_FOUND", "Record not found");
      }
      console.error(err);
      return errorResponse(500, "INTERNAL_ERROR", "Something went wrong");
    }
  };
}