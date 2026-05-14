import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { authMiddleware } from '@/middleware/auth';
import { sendAccountBlockedEmail } from '@/lib/email';

export async function GET(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    if (authResult.user.role !== 'admin') return NextResponse.json({ error: 'Admin access only' }, { status: 403 });

    await connectDB();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const role = searchParams.get('role');
    const search = searchParams.get('search');
    const status = searchParams.get('status');

    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
      ];
    }
    if (status === 'blocked') query.isBlocked = true;
    if (status === 'active') query.isBlocked = false;

    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).select('-password -otp -otpExpiry -resetToken -resetTokenExpiry').lean(),
      User.countDocuments(query),
    ]);

    return NextResponse.json({ users, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    if (authResult.user.role !== 'admin') return NextResponse.json({ error: 'Admin access only' }, { status: 403 });

    await connectDB();
    const { userId, action, reason } = await request.json();
    const user = await User.findById(userId);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (action === 'block') {
      user.isBlocked = true;
      user.blockReason = reason || 'Violation of terms of service';
      await user.save();
      await sendAccountBlockedEmail(user.email, user.name, reason);
    } else if (action === 'unblock') {
      user.isBlocked = false;
      user.blockReason = '';
      await user.save();
    } else if (action === 'verify') {
      user.isVerified = true;
      await user.save();
    } else if (action === 'changeRole') {
      user.role = reason; // reason field used for new role
      await user.save();
    }

    return NextResponse.json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}
