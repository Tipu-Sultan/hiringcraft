import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { authMiddleware } from '@/middleware/auth';

export async function PUT(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });

    await connectDB();
    const body = await request.json();
    const allowedFields = ['name', 'phone', 'bio', 'location', 'website', 'linkedin', 'github',
      'skills', 'avatar', 'resume', 'companyName', 'companyLogo', 'companyDescription',
      'companySize', 'companyWebsite', 'industry'];

    const updates = {};
    allowedFields.forEach(field => {
      if (body[field] !== undefined) updates[field] = body[field];
    });

    const user = await User.findByIdAndUpdate(authResult.user._id, updates, { new: true });
    return NextResponse.json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    return NextResponse.json({ user: authResult.user.toSafeObject() });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}
