import { NextResponse } from 'next/server';

import connectDB from '@/lib/mongodb';
import Job from '@/models/Job';
import Notification from '@/models/Notification';
import { authMiddleware } from '@/middleware/auth';

export async function GET(request, context) {
  try {
    await connectDB();

    const params = await context.params;

    const job = await Job.findById(params.id)
      .populate(
        'employer',
        'name email avatar companyName companyLogo companyDescription companySize companyWebsite industry'
      )
      .lean();

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    if (job.isBlocked) {
      return NextResponse.json(
        { error: 'This job is not available' },
        { status: 404 }
      );
    }

    // Increment views
    await Job.findByIdAndUpdate(params.id, {
      $inc: { views: 1 },
    });

    return NextResponse.json({ job });

  } catch (error) {
    console.error('GET Job Error:', error);

    return NextResponse.json(
      { error: 'Failed to fetch job' },
      { status: 500 }
    );
  }
}


export async function PUT(request, context) {
  try {
    const authResult = await authMiddleware(request);

    if (authResult.error) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    await connectDB();

    const params = await context.params;

    const job = await Job.findById(params.id);

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    const isOwner =
      job.employer.toString() === authResult.user._id.toString();

    const isAdmin = authResult.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: 'Not authorized' },
        { status: 403 }
      );
    }

    const body = await request.json();

    Object.assign(job, body);

    await job.save();

    return NextResponse.json({
      success: true,
      job,
    });

  } catch (error) {
    console.error('PUT Job Error:', error);

    return NextResponse.json(
      { error: 'Failed to update job' },
      { status: 500 }
    );
  }
}


export async function DELETE(request, context) {
  try {
    const authResult = await authMiddleware(request);

    if (authResult.error) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    await connectDB();

    const params = await context.params;

    const job = await Job.findById(params.id);

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    const isOwner =
      job.employer.toString() === authResult.user._id.toString();

    const isAdmin = authResult.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: 'Not authorized' },
        { status: 403 }
      );
    }

    await Job.findByIdAndDelete(params.id);

    return NextResponse.json({
      success: true,
      message: 'Job deleted',
    });

  } catch (error) {
    console.error('DELETE Job Error:', error);

    return NextResponse.json(
      { error: 'Failed to delete job' },
      { status: 500 }
    );
  }
}