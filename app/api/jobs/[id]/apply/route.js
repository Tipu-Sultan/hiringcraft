import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Job from '@/models/Job';
import Application from '@/models/Application';
import Notification from '@/models/Notification';
import { authMiddleware } from '@/middleware/auth';
import { sendJobApplicationEmail } from '@/lib/email';

export async function POST(request, context) {
  try {
    const params = await context.params;
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    if (authResult.user.role !== 'normal') {
      return NextResponse.json({ error: 'Only job seekers can apply' }, { status: 403 });
    }

    await connectDB();
    const job = await Job.findById(params.id).populate('employer');
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    if (job.status !== 'active') return NextResponse.json({ error: 'This job is no longer accepting applications' }, { status: 400 });
    if (job.isBlocked) return NextResponse.json({ error: 'Job not available' }, { status: 400 });

    const existing = await Application.findOne({ job: params.id, applicant: authResult.user._id });
    if (existing) return NextResponse.json({ error: 'You have already applied for this job' }, { status: 400 });

    const { coverLetter, resume } = await request.json();

    const application = new Application({
      job: params.id,
      applicant: authResult.user._id,
      employer: job.employer._id,
      coverLetter,
      resume: resume || authResult.user.resume,
      timeline: [{
        status: 'pending',
        message: 'Application received',
        timestamp: new Date(),
      }],
    });

    await application.save();

    // Update job applicationsCount
    await Job.findByIdAndUpdate(params.id, { $inc: { applicationsCount: 1 } });

    // Send email to applicant
    await sendJobApplicationEmail(
      authResult.user.email,
      authResult.user.name,
      job.title,
      job.companyName
    );

    // Notify employer
    await Notification.create({
      recipient: job.employer._id,
      type: 'application_received',
      title: 'New Job Application!',
      message: `${authResult.user.name} applied for "${job.title}"`,
      link: `/dashboard/employer/applicants/${application._id}`,
      data: { applicationId: application._id, jobId: job._id },
    });

    return NextResponse.json({ success: true, application }, { status: 201 });
  } catch (error) {
    console.error('Apply error:', error);
    return NextResponse.json({ error: 'Failed to submit application' }, { status: 500 });
  }
}
