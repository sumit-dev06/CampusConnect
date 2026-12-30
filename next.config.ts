import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const securityHeaders = [
  ...(isProd
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(isProd
    ? [{ key: "Content-Security-Policy", value: "upgrade-insecure-requests" }]
    : []),
];

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    // Deleted routes that are still indexed/bookmarked. Handled in the
    // Next worker (near-zero CPU: middleware skips these paths, no DB call).
    // public/_redirects mirrors these at the Cloudflare edge when honored.
    return [
      { source: "/campus", destination: "/explore", permanent: true },
      { source: "/campus/:path*", destination: "/explore", permanent: true },
      { source: "/sell", destination: "/dashboard", permanent: true },
      { source: "/my-items", destination: "/dashboard", permanent: true },
      { source: "/verify", destination: "/login", permanent: true },
    ];
  },
};

export default nextConfig;
