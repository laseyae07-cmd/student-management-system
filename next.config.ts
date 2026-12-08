import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build a small self-contained server (.next/standalone) for the Docker image
  output: "standalone",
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
