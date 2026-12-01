import httpStatus from 'http-status';
import mongoose from 'mongoose';
import AppError from '../../errors/AppError';
import { cancelAutoApproveJob } from '../../utils/autoApprove.job';
import { User } from '../Auth/auth.model';
import { JobSubmission } from '../JobSubmission/JobSubmission.model';
import { Report } from '../report/report.model';
import { settingsService } from '../settings/settings.service';
import { IJob } from './job.interface';
import { Job } from './job.model';

// const jobPost = async (
//   userId: string,
//   data: {
//     title: string;
//     description: string;
//     jobUrl: string;
//     screenshotTitles: string[];
//     thumbnail?: string;
//   },
//   file,
// ) => {
//   if (file) {
//     const imageName = `${data.title}${data?.description}`;
//     const path = file?.path;
//     const { secure_url } = await sendImageToCloudinary(imageName, path);
//     data.thumbnail = secure_url as string;
//   }
//   const existing = await Job.findOne({ postedBy: userId });
//   if (existing) {
//     throw new AppError(
//       httpStatus.BAD_REQUEST,
//       'User can post only one job, please edit it',
//     );
//   }

//   const user = await User.findById(userId);
//   if (!user || user.wallet <= 0) {
//     throw new AppError(
//       httpStatus.BAD_REQUEST,
//       'Insufficient  balance to post job.',
//     );
//   }

//   const job = new Job({
//     title: data.title,
//     description: data.description,
//     jobUrl: data.jobUrl,
//     screenshotTitles: data.screenshotTitles,
//     thumbnail: data.thumbnail || '',
//     postedBy: userId,
//   });

//   await job.save();
//   return job;
// };
// Utility: sanitize public_id

// Job Create
const jobPost = async (
  userId: string,
  data: {
    title: string;
    description: string;
    jobUrl: string;
    screenshotTitles: string[];
    thumbnail?: string;
  },
) => {
  const existing = await Job.findOne({ postedBy: userId });
  if (existing) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'User can post only one job, please edit it',
    );
  }

  const user = await User.findById(userId);
  if (!user || user.wallet <= 0) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Insufficient balance to post job.',
    );
  }

  const settings = await settingsService.getSettings();
  const cleanedScreenshotTitles = (data.screenshotTitles || [])
    .map((t) => t.trim())
    .filter(Boolean);

  if (cleanedScreenshotTitles.length > settings.maxScreenshots) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Maximum ${settings.maxScreenshots} screenshot requirements allowed`,
    );
  }

  const job = new Job({
    title: data.title,
    description: data.description,
    jobUrl: data.jobUrl,
    screenshotTitles: cleanedScreenshotTitles,
    thumbnail: data.thumbnail || '',
    postedBy: userId,
  });

  await job.save();
  console.log(job);
  return job;
};

// Job Update
const updateJob = async (
  jobId: string,
  userId: string,
  data: Partial<IJob>,
  userRole?: string,
) => {
  const isAdmin = userRole === 'admin' || userRole === 'superAdmin';
  const job = isAdmin
    ? await Job.findById(jobId)
    : await Job.findOne({ _id: jobId, postedBy: userId });

  if (!job) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      'Job not found or permission denied',
    );
  }

  const settings = await settingsService.getSettings();
  const updatePayload: Partial<IJob> = {};

  if (!isAdmin) {
    updatePayload.approvedByAdmin = false; // admin has to approve again after user update
  } else if (data.approvedByAdmin !== undefined) {
    updatePayload.approvedByAdmin = data.approvedByAdmin;
  }

  if (data.title !== undefined) updatePayload.title = data.title;
  if (data.description !== undefined)
    updatePayload.description = data.description;
  if (data.jobUrl !== undefined) updatePayload.jobUrl = data.jobUrl;
  if (data.thumbnail !== undefined) updatePayload.thumbnail = data.thumbnail;

  if (data.screenshotTitles !== undefined) {
    const cleanedScreenshotTitles = data.screenshotTitles
      .map((t) => t.trim())
      .filter(Boolean);

    if (cleanedScreenshotTitles.length > settings.maxScreenshots) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `Maximum ${settings.maxScreenshots} screenshot requirements allowed`,
      );
    }

    updatePayload.screenshotTitles = cleanedScreenshotTitles;
  }

  const result = await Job.findByIdAndUpdate(jobId, updatePayload, {
    new: true,
    runValidators: true,
  });
  console.log(result);
  return result;
};

const approveOrrejectJob = async (
  jobId: string,
  adminId: string,
  action: 'approve' | 'reject',
) => {
  const job = await Job.findById(jobId);
  if (!job) {
    throw new AppError(httpStatus.NOT_FOUND, 'Job not found');
  }
  if (action === 'approve') {
    job.approvedByAdmin = true;
  } else {
    job.approvedByAdmin = false;
  }

  const result = await job.save();
  return result;
};
const getJobsByOwner = async (ownerId: string) => {
  const jobs = await Job.find({ postedBy: ownerId })
    .sort({ createdAt: -1 })
    .lean();

  const jobsWithSubmissions = await Promise.all(
    jobs.map(async (job) => {
      const submissions = await JobSubmission.find({ job: job._id })
        .populate('user', 'name email ProfileImage')
        .sort({ createdAt: -1 }) // শুধুমাত্র name, email, ProfileImage
        .lean();

      return { ...job, submissions };
    }),
  );

  return jobsWithSubmissions;
};

// 3. Get all deposits for admin
// For Admin (see all jobs + their submissions)
const getAllJobForAdmin = async () => {
  const jobs = await Job.find()
    .sort({ createdAt: -1 })
    .populate('postedBy', 'name email') // Job owner info
    .lean();
  for (const job of jobs) {
    const submissions = await JobSubmission.find({ job: job._id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (job as any).submissions = submissions;
  }

  return jobs;
};

// const getOwnJobSubmitted = async (ownId) => {
//   return await Job.find({ 'completedBy.user': ownId }) // <-- use braces
//     .populate('completedBy.user', 'name email')
//     .sort({ createdAt: -1 });
// };

// const updateJob = async (
//   jobId: string,
//   userId: string,
//   data: Partial<IJob>,
//   file,
// ) => {
//   if (file) {
//     const imageName = `${data.title}${data?.description}`;
//     const path = file?.path;
//     const { secure_url } = await sendImageToCloudinary(imageName, path);
//     data.thumbnail = secure_url as string;
//   }
//   const job = await Job.findOne({ _id: jobId, postedBy: userId });
//   if (!job) {
//     throw new AppError(
//       httpStatus.NOT_FOUND,
//       'Job not found or permission denied',
//     );
//   }
//   data.approvedByAdmin = false;
//   const result = await Job.findByIdAndUpdate(jobId, data, {
//     new: true,
//     runValidators: true,
//   });
//   return result;
// };
// const getWorkplaceJobs = async (userId) => {
//   const jobs = await Job.find({
//     approvedByAdmin: true, // শুধু approved job গুলো
//     completedBy: {
//       $not: {
//         $elemMatch: {
//           user: userId,
//           status: 'approved',
//           completedAt: { $gt: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // শেষ ২৪ ঘন্টার মধ্যে
//         },
//       },
//     },
//   })
//     .populate('postedBy', 'name email') // 👈 job owner info show হবে
//     .select('-completedBy');
//   return jobs;
// };

// const getWorkplaceJobs = async (userId: string) => {
//   // ✅ ইউজারের গত ২৪ ঘণ্টায় সাবমিট করা job বাদ দিচ্ছি
//   const completedJobs = await JobSubmission.find({
//     user: userId,
//     submittedAt: { $gt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
//   }).distinct('job');

//   // ✅ সব approved job নিচ্ছি, যেগুলো completed নয়
//   const jobs = await Job.find({
//     approvedByAdmin: true,
//     _id: { $nin: completedJobs },
//   })
//     .populate('postedBy', 'name email surfingBalance')
//     .lean();

//   // ✅ filter: যার surfingBalance <= 0 → তার job বাদ
//   const filteredJobs = jobs.filter((job) => {
//     const postedBy = job.postedBy as any;
//     return postedBy?.surfingBalance > 0;
//   });

//   return filteredJobs;
// };
const getWorkplaceJobs = async (userId: string) => {
  const settings = await settingsService.getSettings();
  const cooldownHours = settings.reappearanceIntervalHours || 24;
  const cooldownCutoff = new Date(Date.now() - cooldownHours * 60 * 60 * 1000);

  // 1️⃣ Get jobs submitted by this user within the admin-configured cooldown window
  const completedJobs = await JobSubmission.find({
    user: userId,
    submittedAt: { $gt: cooldownCutoff },
  }).distinct('job');

  // 2️⃣ Fetch approved jobs not currently in cooldown for this user
  const jobs = await Job.find({
    approvedByAdmin: true,
    _id: { $nin: completedJobs },
  })
    .sort({ createdAt: 1 })
    .populate({
      path: 'postedBy',
      match: { surfingBalance: { $gt: 0 } }, // owner must have balance
      select: 'name email surfingBalance', // only fetch these fields
    })
    .lean();

  // 3️⃣ Filter out jobs where postedBy is null, then sort by surfingBalance DESC, createdAt ASC
  const sortedJobs = jobs
    .filter((job) => job.postedBy)
    .sort((a, b) => {
      const balanceA = (a.postedBy as { surfingBalance?: number })?.surfingBalance ?? 0;
      const balanceB = (b.postedBy as { surfingBalance?: number })?.surfingBalance ?? 0;
      if (balanceB !== balanceA) {
        return balanceB - balanceA;
      }
      const createdA = new Date(a.createdAt).getTime();
      const createdB = new Date(b.createdAt).getTime();
      return createdA - createdB;
    });

  return sortedJobs;
};

const deleteJobByAdmin = async (jobId: string) => {
  const job = await Job.findById(jobId);
  if (!job) {
    throw new AppError(httpStatus.NOT_FOUND, 'Job not found');
  }

  const submissions = await JobSubmission.find({ job: jobId }).select(
    '_id autoApproveJobId',
  );

  for (const sub of submissions) {
    if (sub.autoApproveJobId) {
      try {
        await cancelAutoApproveJob(sub);
      } catch (err) {
        console.error('Failed to cancel auto-approve job:', err);
      }
    }
  }

  const submissionIds = submissions.map((s) => s._id);

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    if (submissionIds.length > 0) {
      await Report.deleteMany({
        submission: { $in: submissionIds },
      }).session(session);
    }

    await JobSubmission.deleteMany({ job: jobId }).session(session);
    const deletedJob = await Job.findByIdAndDelete(jobId).session(session);

    await session.commitTransaction();
    session.endSession();
    return deletedJob;
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

export const jobService = {
  jobPost,
  getAllJobForAdmin,
  updateJob,
  approveOrrejectJob,
  getWorkplaceJobs,
  getJobsByOwner,
  deleteJobByAdmin,
};
