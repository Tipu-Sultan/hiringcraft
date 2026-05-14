import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { generateOTP } from '@/utils/helpers';
import { sendOTPEmail } from '@/lib/email';

export async function POST(request) {
  try {
    await connectDB();
    const { userId } = await request.json();

    const user = await User.findById(userId);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    if (user.isVerified) return NextResponse.json({ error: 'Already verified' }, { status: 400 });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOTPEmail(user.email, otp, user.name);

    return NextResponse.json({ success: true, message: 'OTP sent successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to resend OTP' }, { status: 500 });
  }
}
