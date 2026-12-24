import type { AuthConfig } from "convex/server";

export default {
	providers: [
		{
			// The Clerk Frontend API URL. Convex refuses to deploy while it is unset,
			// which is what the assertion relies on.
			domain: process.env.CLERK_JWT_ISSUER_DOMAIN!,
			applicationID: "convex",
		},
	],
} satisfies AuthConfig;
