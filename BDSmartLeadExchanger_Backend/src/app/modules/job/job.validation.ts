import { z } from 'zod';

// User creates job
const jobSchema = z.object({
  body: z.object({
    title: z.string().min(5, 'Job title must be at least 5 characters'),
    description: z
      .string()
      .min(10, 'Job description must be at least 10 characters'),
    jobUrl: z.string().url('Must be a valid URL'),
    screenshotTitles: z
      .array(z.string())
      .max(20, 'Max 20 screenshot titles allowed'),
    thumbnail: z.string().optional(), // file path or URL
  }),
});

const updateJobSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(5, 'Job title must be at least 5 characters')
      .optional(),
    description: z
      .string()
      .min(10, 'Job description must be at least 10 characters')
      .optional(),
    jobUrl: z.string().url('Must be a valid URL').optional(),
    screenshotTitles: z
      .array(z.string())
      .max(20, 'Max 20 screenshot titles allowed')
      .optional(),
    thumbnail: z.string().optional(),
  }),
});

export const jobValidation = {
  jobSchema,
  updateJobSchema,
};
