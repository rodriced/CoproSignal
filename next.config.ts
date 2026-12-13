import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AGENTS.md belongs to the zero-to-prod method: Next.js must not write into it.
  agentRules: false,
  experimental: { agentUpgrade: false },
  /* config options here */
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
