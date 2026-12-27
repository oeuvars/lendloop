import type { NextConfig } from "next";
import { FONT_FILES } from "./src/app/constants";
import { APP_ROUTES } from "./src/lib/routes/constants";
import { SECURITY_HEADERS } from "./src/lib/security/constants";

/**
 * Sends every page of the host the site had before to the same page of `APP_BASE_URL`, permanently.
 * `APP_BASE_URL_PREVIOUS` holds the former base address. A blank one adds no redirect, and neither does
 * one that names the present host, because a permanent redirect of a host to itself never ends and
 * browsers keep it.
 *
 * Next.js fixes redirects when it builds, so a new address takes a new build. It adds the query by
 * itself, and it leaves its own files under `/_next` alone.
 */
function formerHostRedirects() {
  const former = process.env.APP_BASE_URL_PREVIOUS;
  const present = process.env.APP_BASE_URL;
  if (!former || !present) return [];

  const { hostname } = new URL(former);
  const target = new URL(present);
  if (hostname === target.hostname) return [];

  return [
    {
      source: "/:path*",
      // Next.js reads the value as a pattern, where a bare dot stands for any character.
      has: [{ type: "host" as const, value: hostname.replaceAll(".", "\\.") }],
      destination: `${target.origin}/:path*`,
      permanent: true,
    },
  ];
}

const nextConfig: NextConfig = {
  headers: async () => [
    { source: "/(.*)", headers: [...SECURITY_HEADERS.EVERY_RESPONSE] },
    { source: FONT_FILES.PATTERN, headers: [{ key: "Cache-Control", value: FONT_FILES.CACHING }] },
  ],
  redirects: async () => [
    // First, so that a request to the former host moves to the present one before anything else.
    ...formerHostRedirects(),
    // Home has no page below it, and an address there may be kept from when a loan had one. It is not
    // permanent, because a browser keeps a permanent redirect for good and a page may stand there again.
    { source: `${APP_ROUTES.HOME}/:path+`, destination: APP_ROUTES.HOME, permanent: false },
  ],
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
