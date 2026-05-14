import { getTokenFromRequest, verifyToken } from '@/lib/jwt';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { NextResponse } from 'next/server';

export async function authMiddleware(request) {
  const token = getTokenFromRequest(request);
  if (!token) {
    return { error: 'Authentication required', status: 401 };
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return { error: 'Invalid or expired token', status: 401 };
  }

  await connectDB();
  const user = await User.findById(decoded.userId);
  if (!user) {
    return { error: 'User not found', status: 401 };
  }
  if (user.isBlocked) {
    return { error: 'Account has been suspended', status: 403 };
  }

  return { user };
}

export function requireRole(roles) {
  return async (request) => {
    const result = await authMiddleware(request);
    if (result.error) return result;
    if (!roles.includes(result.user.role)) {
      return { error: 'Access denied', status: 403 };
    }
    return result;
  };
}
