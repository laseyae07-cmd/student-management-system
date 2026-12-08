import { z } from "zod";
import { optionalDate, optionalText, pagination } from "./common";

export const studentStatus = z.enum(["ACTIVE", "INACTIVE", "GRADUATED"]);

const studentFields = {
  firstName: z.string().trim().min(1, "First name is required").max(50),
  lastName: z.string().trim().min(1, "Last name is required").max(50),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: optionalText(20),
  address: optionalText(200),
  dateOfBirth: optionalDate,
};

const password = z.string().min(8, "Password must be at least 8 characters").max(100);

// Unknown fields (like "role") are silently dropped by zod, so they can never reach the database
export const createStudentSchema = z.object({
  ...studentFields,
  status: studentStatus.default("ACTIVE"),
  password,
});

export const updateStudentSchema = z.object({ ...studentFields, status: studentStatus, password }).partial();

export const studentListQuery = z.object({
  search: z.string().trim().max(100).optional(),
  status: studentStatus.optional(),
  courseId: z.string().max(50).optional(),
  sortBy: z.enum(["createdAt", "studentNo", "lastName"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  ...pagination,
});