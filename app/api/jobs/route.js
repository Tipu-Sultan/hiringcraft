import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Job from '@/models/Job';
import { authMiddleware } from '@/middleware/auth';
import { sendJobPostedEmail } from '@/lib/email';
import Notification from '@/models/Notification';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 12;
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';
    const category = searchParams.get('category') || '';
    const location = searchParams.get('location') || '';
    const experience = searchParams.get('experience') || '';
    const salaryMin = searchParams.get('salaryMin');
    const salaryMax = searchParams.get('salaryMax');
    const sort = searchParams.get('sort') || 'latest';

    const query = { status: 'active', isBlocked: false };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skills: { $in: [new RegExp(search, 'i')] } },
      ];
    }
    if (type) query.type = type;
    if (category) query.category = category;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (experience) query.experienceLevel = experience;
    if (salaryMin) query.salaryMin = { $gte: parseInt(salaryMin) };
    if (salaryMax) query.salaryMax = { $lte: parseInt(salaryMax) };

    const sortOptions = {
      latest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      salary_high: { salaryMax: -1 },
      salary_low: { salaryMin: 1 },
      popular: { applicationsCount: -1 },
    };

    const skip = (page - 1) * limit;
    const [jobs, total] = await Promise.all([
      Job.find(query)
        .sort(sortOptions[sort] || sortOptions.latest)
        .skip(skip)
        .limit(limit)
        .populate('employer', 'name email avatar companyName companyLogo')
        .lean(),
      Job.countDocuments(query),
    ]);

    return NextResponse.json({
      jobs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    if (authResult.user.role !== 'employer') {
      return NextResponse.json({ error: 'Only employers can post jobs' }, { status: 403 });
    }

    await connectDB();
    const body = await request.json();
    const { title, description, requirements, responsibilities, location, type, category,
      experienceLevel, salaryMin, salaryMax, salaryCurrency, salaryPeriod, skills, benefits,
      applicationDeadline, status, urgent, featured } = body;

    if (!title || !description || !location || !type || !category || !experienceLevel) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    const employer = authResult.user;
    const job = new Job({
      title, description, requirements, responsibilities,
      employer: employer._id,
      companyName: employer.companyName || employer.name,
      companyLogo: employer.companyLogo || employer.avatar,
      location, type, category, experienceLevel,
      salaryMin, salaryMax, salaryCurrency, salaryPeriod,
      skills: skills || [],
      benefits: benefits || [],
      applicationDeadline,
      status: status || 'active',
      urgent, featured,
    });

    await job.save();

    // Send email notification
    await sendJobPostedEmail(employer.email, employer.name, title);

    // Create notification
    await Notification.create({
      recipient: employer._id,
      type: 'job_posted',
      title: 'Job Posted Successfully!',
      message: `Your job "${title}" is now live.`,
      link: `/dashboard/employer/jobs`,
    });

    return NextResponse.json({ success: true, job }, { status: 201 });
  } catch (error) {
    console.error('Post job error:', error);
    return NextResponse.json({ error: 'Failed to post job' }, { status: 500 });
  }
}
