import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  env: {
    NVIDIA_API_KEY: process.env.NVIDIA_API_KEY,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
