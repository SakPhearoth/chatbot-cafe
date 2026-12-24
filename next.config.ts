import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The only allowed quality, so every photo uses it. The default, 75, looks soft.
  images: { qualities: [90] },
};

export default nextConfig;
