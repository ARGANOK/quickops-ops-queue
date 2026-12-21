
import { z } from "zod";

export const RequestSkillSchema = z.enum([
  "api",
  "ui",
  "data",
  "security",
]);

export const RequestPrioritySchema = z
  .number()
  .int()
  .min(1)
  .max(3);

export const CreateRequestSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must contain at least 3 characters")
      .max(120, "Title cannot exceed 120 characters"),

    priority: RequestPrioritySchema,

    skill: RequestSkillSchema,

    effortPoints: z
      .number()
      .int()
      .min(1)
      .max(5),
  })
  .strict();

export type CreateRequestInput = z.infer<
  typeof CreateRequestSchema
>;
