import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.MY_CLOUDNARY_NAME,
  api_key: process.env.CLOUDNARY_API_KEY,
  api_secret: process.env.CLOUDNARY_API_SECRET,
});

export const uploadMedia = async (buffer, contentType, folder = 'hiringcraft_web') => {
  try {
    let resourceType = 'image';

    if (contentType?.startsWith('video')) resourceType = 'video';
    else if (contentType?.startsWith('application/') || 
             contentType === 'application/pdf' || 
             contentType.includes('word')) {
      resourceType = 'raw';
    }

    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { 
          resource_type: resourceType, 
          folder,
          // You can add more options here
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(buffer);
    });

    return result;
  } catch (err) {
    throw new Error(`Cloudinary Upload Error: ${err.message}`);
  }
};