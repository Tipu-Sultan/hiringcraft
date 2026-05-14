import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Job from '@/models/Job';
import Application from '@/models/Application';
import { authMiddleware } from '@/middleware/auth';

export async function GET(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    if (authResult.user.role !== 'employer') return NextResponse.json({ error: 'Employer access only' }, { status: 403 });

    await connectDB();
    const employerId = authResult.user._id;

    const [
      totalJobs, activeJobs, pausedJobs, closedJobs,
      totalApplications, pendingApplications, interviewApplications, acceptedApplications,
      recentApplications, jobStats,
    ] = await Promise.all([
      Job.countDocuments({ employer: employerId }),
      Job.countDocuments({ employer: employerId, status: 'active' }),
      Job.countDocuments({ employer: employerId, status: 'paused' }),
      Job.countDocuments({ employer: employerId, status: 'closed' }),
      Application.countDocuments({ employer: employerId }),
      Application.countDocuments({ employer: employerId, status: 'pending' }),
      Application.countDocuments({ employer: employerId, status: 'interview' }),
      Application.countDocuments({ employer: employerId, status: 'accepted' }),
      Application.find({ employer: employerId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('applicant', 'name avatar email')
        .populate('job', 'title')
        .lean(),
      Job.find({ employer: employerId })
        .select('title applicationsCount views status createdAt')
        .sort({ applicationsCount: -1 })
        .limit(5)
        .lean(),
    ]);

    // Monthly application trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlyData = await Application.aggregate([
      { $match: { employer: employerId, createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const statusDistribution = await Application.aggregate([
      { $match: { employer: employerId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    return NextResponse.json({
      overview: { totalJobs, activeJobs, pausedJobs, closedJobs, totalApplications, pendingApplications, interviewApplications, acceptedApplications },
      recentApplications,
      jobStats,
      monthlyData,
      statusDistribution,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
