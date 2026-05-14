import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Job from '@/models/Job';
import User from '@/models/User';
import Notification from '@/models/Notification';
import { authMiddleware } from '@/middleware/auth';

export async function POST(request, context) {
  try {
    const params = await context.params;
    
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });

    await connectDB();
    const { reason } = await request.json();
    const job = await Job.findById(params.id);
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

    const alreadyReported = job.reports.some(r => r.user.toString() === authResult.user._id.toString());
    if (alreadyReported) return NextResponse.json({ error: 'You already reported this job' }, { status: 400 });

    job.reports.push({ user: authResult.user._id, reason });
    job.reportCount = (job.reportCount || 0) + 1;
    await job.save();

    // Update employer report count and auto-block if 5+ reports
    await User.findByIdAndUpdate(job.employer, { $inc: { reportCount: 1 } });
    const employer = await User.findById(job.employer);
    if (employer && employer.reportCount >= 5) {
      // Notify admin
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        await Notification.create({
          recipient: admin._id,
          type: 'system',
          title: '⚠️ High Report Count',
          message: `Employer ${employer.name} has ${employer.reportCount} reports. Consider reviewing.`,
          link: `/dashboard/admin/users/${employer._id}`,
        });
      }
    }

    return NextResponse.json({ success: true, message: 'Job reported successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to report job' }, { status: 500 });
  }
}
