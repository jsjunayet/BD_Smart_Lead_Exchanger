import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { settingsService } from './settings.service';

const getSettings = catchAsync(async (_req, res) => {
  const result = await settingsService.getSettings();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Platform settings retrieved successfully!',
    data: result,
  });
});

const updateSettings = catchAsync(async (req, res) => {
  const result = await settingsService.updateSettings(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Platform settings updated successfully!',
    data: result,
  });
});

export const settingsController = {
  getSettings,
  updateSettings,
};

