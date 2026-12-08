import { z } from "zod";

export const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
};

// Optional text: "" clears the field (null), leaving it out keeps the current value (undefined)
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value === undefined ? undefined : value === "" ? null : value));

// Optional date in YYYY-MM-DD format, with the same "" / undefined rules
export const optionalDate = z
  .string()
  .trim()
  .optional()
  .refine((value) => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))), {
    message: "Use the format YYYY-MM-DD",
  })
  .transform((value) => (value === undefined ? undefined : value === "" ? null : new Date(value)));