import { model, Schema } from 'mongoose';
import {
  ALLOWED_MAX_SCREENSHOTS,
  ALLOWED_REAPPEARANCE_HOURS,
  IPlatformSettings,
} from './settings.interface';

const PlatformSettingsSchema = new Schema<IPlatformSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    reappearanceIntervalHours: {
      type: Number,
      enum: [...ALLOWED_REAPPEARANCE_HOURS],
      default: 24,
      required: true,
    },
    maxScreenshots: {
      type: Number,
      enum: [...ALLOWED_MAX_SCREENSHOTS],
      default: 4,
      required: true,
    },
  },
  { timestamps: true },
);

export const PlatformSettings = model<IPlatformSettings>(
  'PlatformSettings',
  PlatformSettingsSchema,
);

