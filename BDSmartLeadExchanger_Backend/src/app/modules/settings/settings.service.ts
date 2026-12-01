import { IPlatformSettings } from './settings.interface';
import { PlatformSettings } from './settings.model';

const GLOBAL_KEY = 'global';

const getSettings = async () => {
  const settings = await PlatformSettings.findOneAndUpdate(
    { key: GLOBAL_KEY },
    {
      $setOnInsert: {
        key: GLOBAL_KEY,
        reappearanceIntervalHours: 24,
        maxScreenshots: 4,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();

  return settings;
};

const updateSettings = async (
  payload: Partial<
    Pick<IPlatformSettings, 'reappearanceIntervalHours' | 'maxScreenshots'>
  >,
) => {
  const updateFields: Partial<IPlatformSettings> = {};

  if (payload.reappearanceIntervalHours !== undefined) {
    updateFields.reappearanceIntervalHours = payload.reappearanceIntervalHours;
  }
  if (payload.maxScreenshots !== undefined) {
    updateFields.maxScreenshots = payload.maxScreenshots;
  }

  const updated = await PlatformSettings.findOneAndUpdate(
    { key: GLOBAL_KEY },
    {
      $set: updateFields,
      $setOnInsert: { key: GLOBAL_KEY },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  ).lean();

  return updated;
};

export const settingsService = {
  getSettings,
  updateSettings,
};

