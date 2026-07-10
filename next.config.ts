import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export → produces an `out/` folder of static assets that CloudFront
  // serves from S3 (no Node server). NEXT_PUBLIC_* values are inlined at build
  // time, so build with NEXT_PUBLIC_API_URL set for the target environment.
  output: 'export',
  // The export target has no Next image optimization server.
  images: { unoptimized: true },
};

export default nextConfig;
