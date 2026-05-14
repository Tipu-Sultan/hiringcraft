import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { generateOTP } from '@/utils/helpers';
import { sendOTPEmail } from '@/lib/email';

export async function POST(request) {
  try {
    await connectDB();
    const { name, email, password, role, companyName } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const user = new User({
      name,
      email: email.toLowerCase(),
      password,
      role: role || 'normal',
      companyName: role === 'employer' ? companyName : '',
      otp,
      otpExpiry,
      isVerified: false,
    });

    await user.save();
    await sendOTPEmail(email, otp, name);

    return NextResponse.json({
      success: true,
      message: 'Registration successful. Please check your email for OTP.',
      userId: user._id,
    }, { status: 201 });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}
