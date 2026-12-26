"use client";

import { SignIn } from "@clerk/nextjs";
import { use, type ReactNode } from "react";
import { browser } from "react-dom";

/**
 * Clerk's form. It renders in the browser only, because Clerk adds an element once it has loaded, which the
 * server's HTML cannot have. Until then the page shows the fallback of the `Suspense` around it.
 */
export function SignInForm({ placeholder }: { placeholder: ReactNode }) {
	use(browser("Clerk adds an element once it has loaded."));

	return <SignIn withSignUp fallback={placeholder} />;
}
