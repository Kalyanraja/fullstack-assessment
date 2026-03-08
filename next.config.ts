import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Bug fix #12 (Kalyan Raja Kadari): The product data uses two different
    // Amazon CDN hostnames. The original config only allowed m.media-amazon.com,
    // causing runtime errors for any product whose images are hosted on
    // images-na.ssl-images-amazon.com.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'm.media-amazon.com',
      },
      {
        protocol: 'https',
        hostname: 'images-na.ssl-images-amazon.com',
      },
    ],
  },
};

export default nextConfig;
