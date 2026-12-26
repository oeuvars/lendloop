import { ClerkProvider } from "@clerk/nextjs";
import type { ReactNode } from "react";
import { APP_ROUTES, PUBLIC_ROUTES } from "@/lib/routes/constants";
import { CLERK_APPEARANCE, CLERK_LOCALIZATION } from "./constants";
import { ConvexClientProvider } from "./convex-client-provider";

export function Providers({ children }: { children: ReactNode }) {
	return (
		<ClerkProvider
			appearance={CLERK_APPEARANCE}
			localization={CLERK_LOCALIZATION}
			// Sign-up is a step of the same page, and Clerk finds it from this address.
			signInUrl={PUBLIC_ROUTES.SIGN_IN}
			signInFallbackRedirectUrl={APP_ROUTES.HOME}
			signUpFallbackRedirectUrl={APP_ROUTES.HOME}
			afterSignOutUrl={PUBLIC_ROUTES.HOME}
		>
			<ConvexClientProvider>{children}</ConvexClientProvider>
		</ClerkProvider>
	);
}
