import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Application from '@/models/Application';
import { authMiddleware } from '@/middleware/auth';

export async function GET(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    if (authResult.user.role !== 'employer') return NextResponse.json({ error: 'Employer access only' }, { status: 403 });

    await connectDB();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const status = searchParams.get('status');
    const jobId = searchParams.get('jobId');

    const query = { employer: authResult.user._id };
    if (status) query.status = status;
    if (jobId) query.job = jobId;

    const skip = (page - 1) * limit;
    const [applications, total] = await Promise.all([
      Application.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('applicant', 'name email avatar phone skills bio resume location')
        .populate('job', 'title type location')
        .lean(),
      Application.countDocuments(query),
    ]);

    return NextResponse.json({ applications, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch applicants' }, { status: 500 });
  }
}
