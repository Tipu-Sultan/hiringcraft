import { NextResponse } from 'next/server';
import { authMiddleware } from '@/middleware/auth';
import Ably from 'ably';

export async function GET(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });

    const ably = new Ably.Rest(process.env.NEXT_PUBLIC_ABLY_API_KEY);
    const tokenRequest = await ably.auth.createTokenRequest({
      clientId: authResult.user._id.toString(),
      capability: { '*': ['subscribe', 'publish', 'presence'] },
    });

    return NextResponse.json(tokenRequest);
  } catch (error) {
    console.error('Ably token error:', error);
    return NextResponse.json({ error: 'Failed to get token' }, { status: 500 });
  }
}
