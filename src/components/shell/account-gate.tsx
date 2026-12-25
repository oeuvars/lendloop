"use client";

import { useAuth } from "@clerk/nextjs";
import { useConvexAuth } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";
import { AccountProblem } from "./account-problem";
import { AccountSession } from "./account-session";
import { AfterDelay } from "./after-delay";
import { ACCOUNT_GATE } from "./constants";

/**
 * Renders its children only for a signed-in person whose account exists, and `placeholder` until that
 * is known.
 */
export function AccountGate({ placeholder, children }: { placeholder: ReactNode; children: ReactNode }) {
	const clerk = useAuth();
	const convex = useConvexAuth();
	const router = useRouter();
	const isSignedOut = clerk.isLoaded && !clerk.isSignedIn;

	useEffect(() => {
		if (isSignedOut) router.replace(PUBLIC_ROUTES.SIGN_IN);
	}, [isSignedOut, router]);

	if (!clerk.isLoaded || !clerk.isSignedIn || convex.isLoading) return placeholder;

	if (!convex.isAuthenticated) {
		return (
			<AfterDelay
				key={clerk.sessionId}
				delayMs={ACCOUNT_GATE.CONFIRMATION_GRACE_MS}
				placeholder={placeholder}
			>
				<AccountProblem title="We could not confirm your sign-in" onRetry={() => window.location.reload()}>
					LendLoop did not accept this sign-in. Try again, or sign out and sign in once more.
				</AccountProblem>
			</AfterDelay>
		);
	}

	return (
		<AccountSession key={clerk.sessionId} sessionId={clerk.sessionId} placeholder={placeholder}>
			{children}
		</AccountSession>
	);
}
