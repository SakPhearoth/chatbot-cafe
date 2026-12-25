import type { NextConfig } from "next";

// React needs eval while developing, never on the real site. Next.js puts its own scripts inside the page, so those stay allowed.
const contentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""};
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data:;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none'
`;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy.replace(/\s+/g, " ").trim() },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        // Browsers ignore this one on http://localhost.
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
      ],
    },
  ],
  // The only allowed quality, so every photo uses it. The default, 75, looks soft.
  images: { qualities: [90] },
};

export default nextConfig;
