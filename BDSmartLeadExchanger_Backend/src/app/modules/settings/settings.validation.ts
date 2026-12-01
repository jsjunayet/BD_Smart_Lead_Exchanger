import { z } from 'zod';
import {
  ALLOWED_MAX_SCREENSHOTS,
  ALLOWED_REAPPEARANCE_HOURS,
} from './settings.interface';

const updateSettingsSchema = z.object({
  body: z
    .object({
      reappearanceIntervalHours: z
        .number()
        .refine(
          (val) =>
            (ALLOWED_REAPPEARANCE_HOURS as readonly number[]).includes(val),
          {
            message: `Reappearance interval must be one of: ${ALLOWED_REAPPEARANCE_HOURS.join(', ')} hours`,
          },
        )
        .optional(),
      maxScreenshots: z
        .number()
        .refine(
          (val) => (ALLOWED_MAX_SCREENSHOTS as readonly number[]).includes(val),
          {
            message: `Max screenshots must be one of: ${ALLOWED_MAX_SCREENSHOTS.join(', ')}`,
          },
        )
        .optional(),
    })
    .refine(
      (data) =>
        data.reappearanceIntervalHours !== undefined ||
        data.maxScreenshots !== undefined,
      {
        message: 'At least one setting must be provided',
      },
    ),
});

export const settingsValidation = {
  updateSettingsSchema,
};

