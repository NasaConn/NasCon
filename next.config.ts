import type { NextConfig } from "next";

const isProd = process.env["NODE_ENV"] === "production";

const nextConfig: NextConfig = {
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
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/**",
      },
    ],
  },

  // ── Security headers ──────────────────────────────────────────────────────
  async headers() {
    const supabaseUrl = process.env["NEXT_PUBLIC_SUPABASE_URL"] ?? "";

    // Content-Security-Policy — tightened for production
    const csp = [
      "default-src 'self'",
      // Scripts: self + Next.js inline scripts (strict-dynamic removes unsafe-inline in modern browsers)
      `script-src 'self' 'unsafe-inline' 'unsafe-eval'${isProd ? " 'strict-dynamic'" : ""}`,
      // Styles: self + inline (Tailwind / CSS-in-JS emit inline)
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      // Fonts
      "font-src 'self' https://fonts.gstatic.com data:",
      // Images: self + Supabase storage CDN + data URIs (avatars)
      `img-src 'self' data: blob: ${supabaseUrl ? new URL(supabaseUrl).origin : ""} https://*.supabase.co`,
      // Connections: self + Supabase REST/Realtime/Storage
      `connect-src 'self' ${supabaseUrl ? new URL(supabaseUrl).origin : ""} https://*.supabase.co wss://*.supabase.co`,
      // Media: self only (no audio/video features)
      "media-src 'none'",
      // Object/embed: none
      "object-src 'none'",
      // Frame ancestors: deny embedding in iframes
      "frame-ancestors 'none'",
      // Forms: self only
      "form-action 'self'",
      // Base URI: self
      "base-uri 'self'",
    ].join("; ");

    return [
      {
        source: "/(.*)",
        headers: [
          // Anti-clickjacking
          { key: "X-Frame-Options", value: "DENY" },
          // MIME sniffing prevention
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Referrer
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // No unnecessary browser features
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          // CSP
          { key: "Content-Security-Policy", value: csp },
          // HSTS — only in production (browsers enforce this)
          ...(isProd
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=63072000; includeSubDomains; preload",
                },
              ]
            : []),
          // XSS protection for older browsers
          { key: "X-XSS-Protection", value: "1; mode=block" },
        ],
      },
    ];
  },
};

export default nextConfig;
