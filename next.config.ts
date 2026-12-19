import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    globalNotFound: true,
  },
  images: {
    qualities: [75, 85],
    // Cap the largest generated width: nothing on this site is shown wider than about 1600 px.
    deviceSizes: [640, 750, 828, 1080, 1280, 1600],
  },
  async redirects() {
    return [{ source: "/", destination: "/en", permanent: false }];
  },
};

export default nextConfig;
