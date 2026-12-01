export const ALLOWED_REAPPEARANCE_HOURS = [24, 12, 8, 5, 3, 2, 1] as const;
export const ALLOWED_MAX_SCREENSHOTS = [4, 5, 6, 10, 15, 20] as const;

export type ReappearanceIntervalHours =
  (typeof ALLOWED_REAPPEARANCE_HOURS)[number];
export type MaxScreenshotsLimit = (typeof ALLOWED_MAX_SCREENSHOTS)[number];

export interface IPlatformSettings {
  key: string;
  reappearanceIntervalHours: ReappearanceIntervalHours;
  maxScreenshots: MaxScreenshotsLimit;
}

