import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ── Experimental Next 16 features ────────────────────────────────────────
  // cacheComponents + partialPrefetching are tightly coupled experimental
  // features. They will be evaluated in Phase 7 (performance pass) once all
  // dynamic routes are fully implemented.
  //
  // cacheComponents: true,
  // partialPrefetching: true,

  // ── Turbopack CSS (Tailwind 4) ────────────────────────────────────────────
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // ── Images ────────────────────────────────────────────────────────────────
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Supabase Storage CDN — populated with real project ref in Phase 2
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/**",
      },
    ],
  },

  // ── Security headers ──────────────────────────────────────────────────────
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
