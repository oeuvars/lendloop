"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { classNames } from "@/components/ui/class-names";
import { NAVIGATION } from "@/components/ui/constants";
import { APP_ROUTES } from "@/lib/routes/constants";
import { HOME_LINKS, PAGE_LAYOUT } from "./constants";

/** The wordmark and the way in, laid over the opening. */
export function HomeHeader() {
	// Undefined until Clerk has loaded, so the first render matches the static page.
	const { isSignedIn } = useAuth();

	return (
		<header className={classNames(PAGE_LAYOUT.GRID, "absolute inset-x-0 top-0 z-30 items-center pt-4")}>
			<p className="col-span-2 text-heading md:col-span-3">{NAVIGATION.WORDMARK}</p>
			{/* A phone shows the sign-in button on the same screen. */}
			<Link
				href={isSignedIn ? APP_ROUTES.TOOLS : HOME_LINKS.SIGN_IN}
				className="hidden min-h-11 min-w-11 items-center justify-end justify-self-end text-data underline-offset-4 hover:underline md:col-span-3 md:col-start-10 md:inline-flex"
			>
				{isSignedIn ? "Open the board" : "Sign in"}
			</Link>
		</header>
	);
}
