// app/api/upload/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { authMiddleware } from '@/middleware/auth';
import { uploadMedia } from '@/lib/cloudinary'; // adjust path as needed

export async function POST(request) {
  try {
    await connectDB();
    const authResult = await authMiddleware(request);
    if (authResult.error) return NextResponse.json({ error: authResult.error }, { status: authResult.status });

    const formData = await request.formData();
    const file = formData.get('file');
    const type = formData.get('type'); // 'avatar' or 'resume'

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let folder = 'peopulse/avatars';
    let resourceType = 'image';

    if (type === 'resume') {
      folder = 'peopulse/resumes';
      resourceType = 'raw';        // Important for PDF, DOC, DOCX
    }

    const result = await uploadMedia(buffer, file.type, folder);

    return NextResponse.json({
      success: true,
      url: result.url,
      publicId: result.public_id,
      resourceType: result.resource_type
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ 
      error: error.message || 'Upload failed' 
    }, { status: 500 });
  }
}