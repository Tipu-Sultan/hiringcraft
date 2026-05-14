import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Application from '@/models/Application';
import Notification from '@/models/Notification';
import { Message, Conversation } from '@/models/Message';
import { authMiddleware } from '@/middleware/auth';
import { sendApplicationStatusEmail, sendInterviewScheduleEmail } from '@/lib/email';
import Ably from 'ably';

const ably = new Ably.Rest(process.env.NEXT_PUBLIC_ABLY_API_KEY);

const AUTO_MESSAGES = {
  reviewing: (name, jobTitle) => `Hi ${name}! 👋 We've started reviewing your application for **${jobTitle}**. We'll keep you updated.`,
  shortlisted: (name, jobTitle) => `🌟 Great news, ${name}! You've been shortlisted for **${jobTitle}**. We were impressed by your profile!`,
  interview: (name, jobTitle, details) => `📅 Congratulations ${name}! Your interview for **${jobTitle}** has been scheduled!\n\n📆 Date: ${details?.dateTime || 'TBD'}\n🔗 Mode: ${details?.mode || 'Online'}\n📍 Location: ${details?.location || 'Will be shared'}`,
  accepted: (name, jobTitle) => `🎉 Congratulations ${name}! We're thrilled to inform you that your application for **${jobTitle}** has been **ACCEPTED**! Welcome aboard! 🚀`,
  rejected: (name, jobTitle) => `Hi ${name}, thank you for applying to **${jobTitle}**. After careful consideration, we've decided to move forward with other candidates. We encourage you to keep applying!`,
};

export async function GET(request, context) {
  try {
    const params = await context.params;

    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });

    await connectDB();
    const application = await Application.findById(params.id)
      .populate('job', 'title companyName companyLogo location type salaryMin salaryMax description employer')
      .populate('applicant', 'name email avatar phone skills resume bio')
      .populate('employer', 'name email avatar companyName companyLogo')
      .lean();

    if (!application) return NextResponse.json({ error: 'Application not found' }, { status: 404 });

    const userId = authResult.user._id.toString();
    const isApplicant = application.applicant._id.toString() === userId;
    const isEmployer = application.employer._id.toString() === userId;
    const isAdmin = authResult.user.role === 'admin';

    if (!isApplicant && !isEmployer && !isAdmin) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    }

    return NextResponse.json({ application });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch application' }, { status: 500 });
  }
}

export async function PUT(request, context) {
  try {
    const params = await context.params;
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });

    await connectDB();
    const application = await Application.findById(params.id)
      .populate('applicant', 'name email')
      .populate('job', 'title companyName employer');

    if (!application) return NextResponse.json({ error: 'Application not found' }, { status: 404 });

    const isEmployer = application.employer.toString() === authResult.user._id.toString();
    const isAdmin = authResult.user.role === 'admin';
    if (!isEmployer && !isAdmin) return NextResponse.json({ error: 'Not authorized' }, { status: 403 });

    const { status, message, interviewDate, interviewMode, interviewLocation, interviewNotes, employerNotes, rating } = await request.json();

    const oldStatus = application.status;
    if (status) application.status = status;
    if (interviewDate) application.interviewDate = new Date(interviewDate);
    if (interviewMode) application.interviewMode = interviewMode;
    if (interviewLocation) application.interviewLocation = interviewLocation;
    if (interviewNotes) application.interviewNotes = interviewNotes;
    if (employerNotes !== undefined) application.employerNotes = employerNotes;
    if (rating) application.rating = rating;

    // Add to timeline
    if (status && status !== oldStatus) {
      application.timeline.push({
        status,
        message: message || `Status updated to ${status}`,
        updatedBy: authResult.user._id,
        timestamp: new Date(),
      });
    }

    await application.save();

    // Send notification and email to applicant
    if (status && status !== oldStatus) {
      await Notification.create({
        recipient: application.applicant._id,
        type: 'application_status',
        title: `Application Update: ${application.job.title}`,
        message: `Your application status changed to ${status}`,
        link: `/applications/${application._id}`,
        data: { status, applicationId: application._id },
      });

      // Send email
      await sendApplicationStatusEmail(
        application.applicant.email,
        application.applicant.name,
        application.job.title,
        application.job.companyName,
        status,
        message
      );

      // Auto generate message in chat
      const autoMsg = AUTO_MESSAGES[status];
      if (autoMsg) {
        const interviewDetails = status === 'interview' ? {
          dateTime: interviewDate ? new Date(interviewDate).toLocaleString() : 'TBD',
          mode: interviewMode || 'Online',
          location: interviewLocation || '',
        } : null;

        const chatContent = autoMsg(application.applicant.name, application.job.title, interviewDetails);
        const conversationId = [application.employer.toString(), application.applicant._id.toString()].sort().join('_');

        await Message.create({
          conversationId,
          sender: application.employer.toString(),
          recipient: application.applicant._id,
          content: chatContent,
          isAutomatic: true,
          application: application._id,
          messageType: 'system',
        });

        await Conversation.findOneAndUpdate(
          { conversationId },
          {
            participants: [application.employer, application.applicant._id],
            lastMessage: chatContent.substring(0, 100),
            lastMessageAt: new Date(),
            application: application._id,
            job: application.job._id,
          },
          { upsert: true }
        );

        // Send real-time message via Ably
        try {
          const channel = ably.channels.get(`chat:${conversationId}`);
          await channel.publish('message', {
            content: chatContent,
            sender: application.employer.toString(),
            isAutomatic: true,
            messageType: 'system',
            timestamp: new Date(),
          });
        } catch (ablyError) {
          console.error('Ably error:', ablyError);
        }
      }

      // Send interview email if scheduled
      if (status === 'interview') {
        await sendInterviewScheduleEmail(
          application.applicant.email,
          application.applicant.name,
          application.job.title,
          application.job.companyName,
          {
            dateTime: interviewDate ? new Date(interviewDate).toLocaleString() : 'TBD',
            mode: interviewMode || 'Online',
            location: interviewLocation,
          }
        );
      }
    }

    return NextResponse.json({ success: true, application });
  } catch (error) {
    console.error('Update application error:', error);
    return NextResponse.json({ error: 'Failed to update application' }, { status: 500 });
  }
}
