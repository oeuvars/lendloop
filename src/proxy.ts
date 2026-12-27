import { clerkMiddleware } from "@clerk/nextjs/server";
import { APP_ROUTES, PUBLIC_ROUTES } from "@/lib/routes/constants";
import { CONTENT_SECURITY_POLICY } from "@/lib/security/constants";

/** The browser reaches Convex over HTTP and over a WebSocket on the same host. */
function convexOrigins() {
	const address = process.env.NEXT_PUBLIC_CONVEX_URL;
	if (!address) throw new Error("NEXT_PUBLIC_CONVEX_URL is not set.");

	const web = new URL(address);
	const socket = new URL(address);
	socket.protocol = web.protocol === "https:" ? "wss:" : "ws:";

	return [web.origin, socket.origin];
}

/** The photos service, where the browser sends pictures and reads them from. None where it is off. */
function photoOrigins() {
	const address = process.env.PHOTOS_URL;

	return address ? [new URL(address).origin] : [];
}

function isAppRoute(pathname: string) {
	return Object.values(APP_ROUTES).some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export default clerkMiddleware(
	async (auth, request) => {
		if (isAppRoute(request.nextUrl.pathname)) await auth.protect();
	},
	{
		signInUrl: PUBLIC_ROUTES.SIGN_IN,
		// Not strict: a prerendered page cannot carry a nonce.
		contentSecurityPolicy: {
			directives: {
				"connect-src": [...convexOrigins(), ...photoOrigins()],
				"img-src": [...CONTENT_SECURITY_POLICY.IMAGE_SOURCES, ...photoOrigins()],
				"font-src": [...CONTENT_SECURITY_POLICY.FONT_SOURCES],
				"object-src": [...CONTENT_SECURITY_POLICY.OBJECT_SOURCES],
				"base-uri": [...CONTENT_SECURITY_POLICY.BASE_SOURCES],
				"frame-ancestors": [...CONTENT_SECURITY_POLICY.FRAME_ANCESTORS],
			},
		},
	},
);

export const config = {
	matcher: [
		// Every page, without Next's internals and static files.
		"/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|otf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
		"/(api|trpc)(.*)",
		// Clerk's Frontend API proxy paths.
		"/__clerk/(.*)",
	],
};
