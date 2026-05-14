import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Message, Conversation } from '@/models/Message';
import { authMiddleware } from '@/middleware/auth';
import Ably from 'ably';

const ably = new Ably.Rest(process.env.NEXT_PUBLIC_ABLY_API_KEY);

export async function GET(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });

    await connectDB();
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');
    const type = searchParams.get('type');

    if (type === 'conversations') {
      const conversations = await Conversation.find({
        participants: authResult.user._id,
      })
        .sort({ lastMessageAt: -1 })
        .populate('participants', 'name avatar email companyName role')
        .populate('job', 'title companyName')
        .lean();

      return NextResponse.json({ conversations });
    }

    if (conversationId) {
      const page = parseInt(searchParams.get('page')) || 1;
      const limit = 50;
      const skip = (page - 1) * limit;

      const messages = await Message.find({ conversationId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('sender', 'name avatar role')
        .lean();

      // Mark messages as read
      await Message.updateMany(
        { conversationId, recipient: authResult.user._id, isRead: false },
        { isRead: true }
      );

      return NextResponse.json({ messages: messages.reverse() });
    }

    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });

    await connectDB();
    const { recipientId, content, jobId } = await request.json();
    if (!recipientId || !content) return NextResponse.json({ error: 'Recipient and content required' }, { status: 400 });

    const conversationId = [authResult.user._id.toString(), recipientId].sort().join('_');

    const message = await Message.create({
      conversationId,
      sender: authResult.user._id,
      recipient: recipientId,
      content,
    });

    await Conversation.findOneAndUpdate(
      { conversationId },
      {
        participants: [authResult.user._id, recipientId],
        lastMessage: content.substring(0, 100),
        lastMessageAt: new Date(),
        ...(jobId && { job: jobId }),
      },
      { upsert: true }
    );

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name avatar role')
      .lean();

    // Send via Ably
    try {
      const channel = ably.channels.get(`chat:${conversationId}`);
      await channel.publish('message', {
        ...populatedMessage,
        timestamp: new Date(),
      });
    } catch (ablyErr) {
      console.error('Ably publish error:', ablyErr);
    }

    return NextResponse.json({ success: true, message: populatedMessage }, { status: 201 });
  } catch (error) {
    console.error('Send message error:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
