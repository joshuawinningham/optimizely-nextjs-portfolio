import type { NextConfig } from "next";
const config: NextConfig = {
  // Use a separate dev cache and server lock while the CMS 12 demo runs.
  ...(process.env.CONTENT_SOURCE === "local" &&
  process.env.CMS_LOCAL_VERSION === "13"
    ? { distDir: ".next-cms13" }
    : {}),
  poweredByHeader: false,
  devIndicators: false,
  images: { localPatterns: [{ pathname: "/images/**", search: "" }] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};
export default config;
