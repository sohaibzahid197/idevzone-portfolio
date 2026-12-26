import type { NextConfig } from "next";

// Only this site's own files may load or run. Next puts small inline scripts and
// styles in the page, so those are allowed; the dev server also needs eval.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

// Applied to every response. The site is fully static with one POST route, so
// it can afford a strict policy without breaking anything.
const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  // Stop the browser from MIME-sniffing a response into something executable.
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // No other origin has a reason to frame this page.
  { key: 'X-Frame-Options', value: 'DENY' },
  // Send the origin cross-site, the full path same-origin.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Nothing here needs camera, microphone or geolocation.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // Only meaningful once the site is served over HTTPS on its own domain.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Silences the workspace-root warning caused by stray lockfiles in the parent
  // directories (~/package-lock.json and ~/Desktop/package-lock.json), which made
  // Next infer the home directory as the project root.
  turbopack: {
    root: __dirname,
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
