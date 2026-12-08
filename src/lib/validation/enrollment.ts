import { z } from "zod";

export const enrollmentSchema = z.object({
  studentId: z.string().min(1, "Choose a student").max(50),
  courseId: z.string().min(1, "Choose a course").max(50),
});