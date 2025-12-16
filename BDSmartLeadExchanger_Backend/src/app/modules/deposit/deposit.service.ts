import httpStatus from 'http-status';
import AppError from '../../errors/AppError';
import { User } from '../Auth/auth.model';
import { getPastDate } from '../JobSubmission/JobSubmission.service';
import { Deposit } from './deposit.model';

const createUserDeposit = async (
  userId: string,
  body: { amount: number; transactionId: string; bkashNumber: string },
) => {
  const deposit = await Deposit.create({
    user: userId,
    ...body,
    status: 'pending',
  });
  return deposit;
};

// 2. Get all deposits for user
const getUserDeposits = async (userId: string) => {
  return await Deposit.find({ user: userId }).sort({ createdAt: -1 });
};

// 3. Get all deposits for admin
const getAllDepositsForAdmin = async () => {
  return await Deposit.find()
    .populate('user', 'name email phoneNumber')
    .sort({ createdAt: -1 });
};

// 4. Admin approve/reject deposit
const updateDepositStatus = async (
  depositId: string,
  status: { status: 'approved' | 'rejected'; message?: string },
) => {
  const deposit = await Deposit.findById(depositId);
  if (!deposit) throw new AppError(httpStatus.NOT_FOUND, 'Deposit not found');
  if (status.status === 'approved') {
    deposit.status = 'approved';
    deposit.message = status.message || 'verified Payment';
    await deposit.save();
    // Update user balance
    const user = await User.findById(deposit.user);
    if (!user) throw new AppError(httpStatus.NOT_FOUND, 'User not found');
    user.wallet = (user.wallet || 0) + 1;
    await user.save();
  } else if (status.status === 'rejected') {
    deposit.status = 'rejected';
    deposit.message = status.message || 'No reason provided';
    await deposit.save();
  }

  return deposit;
};
const deletedSubmissionForJobCleanup = async (days: number) => {
  console.log(days);
  const pastDate = getPastDate(days);
  const result = await Deposit.deleteMany({
    createdAt: { $lt: pastDate },
  });
  return result;
};

export const depositService = {
  createUserDeposit,
  getAllDepositsForAdmin,
  updateDepositStatus,
  getUserDeposits,
  deletedSubmissionForJobCleanup,
};
