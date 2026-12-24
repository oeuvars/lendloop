import { ClerkProvider } from "@clerk/nextjs";
import type { ReactNode } from "react";
import { APP_ROUTES, PUBLIC_ROUTES } from "@/lib/routes/constants";
import { CLERK_APPEARANCE } from "./constants";
import { ConvexClientProvider } from "./convex-client-provider";

export function Providers({ children }: { children: ReactNode }) {
	return (
		<ClerkProvider
			appearance={CLERK_APPEARANCE}
			signInFallbackRedirectUrl={APP_ROUTES.TOOLS}
			signUpFallbackRedirectUrl={APP_ROUTES.TOOLS}
			afterSignOutUrl={PUBLIC_ROUTES.HOME}
		>
			<ConvexClientProvider>{children}</ConvexClientProvider>
		</ClerkProvider>
	);
}
