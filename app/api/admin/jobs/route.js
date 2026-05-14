import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Job from '@/models/Job';
import User from '@/models/User';
import Notification from '@/models/Notification';
import { authMiddleware } from '@/middleware/auth';

export async function GET(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    if (authResult.user.role !== 'admin') return NextResponse.json({ error: 'Admin access only' }, { status: 403 });

    await connectDB();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const reported = searchParams.get('reported');

    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
      ];
    }
    if (reported === 'true') query.reportCount = { $gt: 0 };
    if (status === 'blocked') { query.isBlocked = true; delete query.status; }

    const skip = (page - 1) * limit;
    const [jobs, total] = await Promise.all([
      Job.find(query)
        .sort({ reportCount: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('employer', 'name email companyName')
        .lean(),
      Job.countDocuments(query),
    ]);

    return NextResponse.json({ jobs, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    if (authResult.user.role !== 'admin') return NextResponse.json({ error: 'Admin access only' }, { status: 403 });

    await connectDB();
    const { jobId, action, reason } = await request.json();
    const job = await Job.findById(jobId).populate('employer', 'name email');
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

    if (action === 'block') {
      job.isBlocked = true;
      job.blockReason = reason || 'Policy violation';
      await job.save();
      await Notification.create({
        recipient: job.employer._id,
        type: 'system',
        title: '⚠️ Job Blocked',
        message: `Your job "${job.title}" has been blocked. Reason: ${reason || 'Policy violation'}`,
        link: '/dashboard/employer/jobs',
      });
    } else if (action === 'unblock') {
      job.isBlocked = false;
      job.blockReason = '';
      await job.save();
    } else if (action === 'feature') {
      job.featured = !job.featured;
      await job.save();
    }

    return NextResponse.json({ success: true, job });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update job' }, { status: 500 });
  }
}
