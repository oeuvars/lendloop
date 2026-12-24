import type { NextConfig } from "next";
import { SECURITY_HEADERS } from "./src/lib/security/constants";

const nextConfig: NextConfig = {
  headers: async () => [{ source: "/(.*)", headers: [...SECURITY_HEADERS.EVERY_RESPONSE] }],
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
