/**
 * Response headers that `next.config.ts` sets on every path. That file imports this one by relative
 * path, so nothing here can use the `@` alias.
 */
export const SECURITY_HEADERS = {
	/** Sent with every response. */
	EVERY_RESPONSE: [
		{ key: "X-Content-Type-Options", value: "nosniff" },
		{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
		{ key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
	],
} as const;

/**
 * What the Content-Security-Policy adds to Clerk's defaults. The proxy also adds the Convex origins
 * to `connect-src`, and the origin of `PHOTOS_URL`, where it is set, to `connect-src` and `img-src`.
 */
export const CONTENT_SECURITY_POLICY = {
	/** Images written inline as `data:` addresses, added to Clerk's `img-src`. */
	IMAGE_SOURCES: ["data:"],

	/** Naming `font-src` replaces the `default-src` fallback, so `self` is repeated here. */
	FONT_SOURCES: ["self", "data:"],

	/** No plugin content. */
	OBJECT_SOURCES: ["none"],

	/** A `base` element cannot point relative addresses at another site. */
	BASE_SOURCES: ["self"],

	/** No page can put the app in a frame. */
	FRAME_ANCESTORS: ["none"],
} as const;
