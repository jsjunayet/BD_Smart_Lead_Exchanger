import express from 'express';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { settingsController } from './settings.controller';
import { settingsValidation } from './settings.validation';

const router = express.Router();

router.get(
  '/',
  auth('admin', 'superAdmin', 'user'),
  settingsController.getSettings,
);

router.patch(
  '/',
  auth('admin', 'superAdmin'),
  validateRequest(settingsValidation.updateSettingsSchema),
  settingsController.updateSettings,
);

export const SettingsRoutes = router;

