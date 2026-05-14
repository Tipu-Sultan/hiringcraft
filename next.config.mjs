/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
  env: {
    NEXT_PUBLIC_CLOUDINARY_NAME: process.env.MY_CLOUDNARY_NAME || 'dxpmr6u40',
  },
};

export default nextConfig;
