import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    // Images envoyées depuis le dashboard, stockées dans le bucket Supabase « media ».
    remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/media/**' }],
  },
  experimental: {
    // Envoi des images de la médiathèque (déjà compressées dans le navigateur).
    serverActions: { bodySizeLimit: '5mb' },
  },
  async headers() {
    return [
      {
        // Le dashboard n'est jamais indexé.
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

export default nextConfig;
