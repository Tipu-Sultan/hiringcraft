import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Job from '@/models/Job';
import Application from '@/models/Application';
import { authMiddleware } from '@/middleware/auth';

export async function GET(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    if (authResult.user.role !== 'admin') return NextResponse.json({ error: 'Admin access only' }, { status: 403 });

    await connectDB();

    const [
      totalUsers, totalEmployers, totalJobSeekers, blockedUsers,
      totalJobs, activeJobs, blockedJobs, reportedJobs,
      totalApplications,
      recentUsers, recentJobs,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'employer' }),
      User.countDocuments({ role: 'normal' }),
      User.countDocuments({ isBlocked: true }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'active', isBlocked: false }),
      Job.countDocuments({ isBlocked: true }),
      Job.countDocuments({ reportCount: { $gt: 0 } }),
      Application.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role avatar createdAt isBlocked').lean(),
      Job.find().sort({ createdAt: -1 }).limit(5).populate('employer', 'name').lean(),
    ]);

    const monthlyRegistrations = await User.aggregate([
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 },
    ]);

    return NextResponse.json({
      stats: { totalUsers, totalEmployers, totalJobSeekers, blockedUsers, totalJobs, activeJobs, blockedJobs, reportedJobs, totalApplications },
      recentUsers, recentJobs, monthlyRegistrations,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
