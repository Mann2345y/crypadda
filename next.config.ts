import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets `yarn dev` be opened through this machine's network address, for
  // example from a phone. Next blocks page scripts there by default.
  allowedDevOrigins: ["192.168.*.*"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
