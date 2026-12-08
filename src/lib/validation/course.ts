import { z } from "zod";
import { optionalText, pagination } from "./common";

export const courseStatus = z.enum(["ACTIVE", "ARCHIVED"]);

const courseFields = {
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{2,12}$/, "Use 2-12 letters, numbers or dashes, for example CS101"),
  title: z.string().trim().min(1, "Title is required").max(120),
  description: optionalText(1000),
  credits: z.coerce.number().int().min(1, "Credits must be at least 1").max(30),
  capacity: z.coerce.number().int().min(1, "Capacity must be at least 1").max(1000),
};

export const createCourseSchema = z.object({ ...courseFields, status: courseStatus.default("ACTIVE") });

export const updateCourseSchema = z.object({ ...courseFields, status: courseStatus }).partial();

export const courseListQuery = z.object({
  search: z.string().trim().max(100).optional(),
  status: courseStatus.optional(),
  ...pagination,
});