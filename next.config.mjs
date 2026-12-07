import { withSentryConfig } from "@sentry/nextjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

// Sentry slows down local development a lot, so it is only enabled for
// production builds (npm run build). Set SENTRY_DEV=1 to force it on in dev.
const isDev = process.env.NODE_ENV !== "production";
const useSentry = !isDev || process.env.SENTRY_DEV === "1";

export default useSentry
  ? withSentryConfig(nextConfig, {
      org: "wimbee-s7",
      project: "healthcare",
      silent: !process.env.CI,
      widenClientFileUpload: true,
      tunnelRoute: "/monitoring",
      disableLogger: true,
      automaticVercelMonitors: true,
    })
  : nextConfig;
