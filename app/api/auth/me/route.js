import { NextResponse } from 'next/server';
import { authMiddleware } from '@/middleware/auth';

export async function GET(request) {
  const result = await authMiddleware(request);
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ user: result.user.toSafeObject() });
}
