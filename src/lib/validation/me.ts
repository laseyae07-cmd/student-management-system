import { z } from "zod";
import { optionalDate, optionalText } from "./common";

// Students may only change these fields on their own profile.
// Anything else they send (email, status, studentNo, role...) is dropped by zod.
export const updateMyProfileSchema = z
  .object({
    firstName: z.string().trim().min(1, "First name is required").max(50),
    lastName: z.string().trim().min(1, "Last name is required").max(50),
    phone: optionalText(20),
    address: optionalText(200),
    dateOfBirth: optionalDate,
  })
  .partial();

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(8, "New password must be at least 8 characters").max(100),
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: "New password must be different from the current one",
    path: ["newPassword"],
  });
