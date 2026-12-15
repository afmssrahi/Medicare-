import type { NextConfig } from "next";

/**
 * The AI summary service — a separate backend.
 *
 * The browser calls it through a same-origin path (`/ai-service/...`), and
 * Next.js proxies that to the service. Proxying rather than calling it
 * cross-origin means there is no CORS setup to do and no CORS preflight on
 * the multipart upload.
 *
 * The proxy itself lives in `src/proxy.ts`, not in a `rewrites()` entry here.
 * `next.config.ts` is evaluated at build time, so a rewrite would freeze the
 * destination into the built routes manifest — and `AI_SERVICE_URL` is a
 * run-time setting. The proxy reads it per request, so one image can be
 * pointed at a different service without being rebuilt.
 */
const nextConfig: NextConfig = {
  /* config options here */
  /**
   * The hosts allowed to reach the Next.js dev resources.
   *
   * In development Next.js blocks `/_next/hmr`, `/_next/webpack-hmr` and the
   * font files when they are requested from a different origin than the one
   * the dev server was started on. A Cloudflare tunnel reaches the dev
   * server under a public hostname, so the HMR socket and the web fonts are
   * refused — the page still renders, but the client-side wiring never
   * completes, which breaks the theme and language toggles.
   *
   * `NEXT_PUBLIC_ALLOWED_DEV_ORIGINS` is a comma-separated list, so the
   * tunnel hostname can be supplied without editing this file. The default
   * covers local development.
   */
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    ...(process.env.NEXT_PUBLIC_ALLOWED_DEV_ORIGINS ?? "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  ],
  // Emits .next/standalone with only the traced runtime files, so the Docker
  // image can ship a minimal server instead of the full node_modules tree.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
