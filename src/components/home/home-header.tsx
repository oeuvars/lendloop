"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { classNames } from "@/components/ui/class-names";
import { Logo } from "@/components/ui/logo";
import { APP_ROUTES } from "@/lib/routes/constants";
import { HOME_LINKS, PAGE_LAYOUT } from "./constants";

/** The logo and the way in, laid over the opening. */
export function HomeHeader() {
	// Undefined until Clerk has loaded, so the first render matches the static page.
	const { isSignedIn } = useAuth();

	return (
		<header className={classNames(PAGE_LAYOUT.GRID, "absolute inset-x-0 top-0 z-30 items-center pt-4")}>
			<div className="col-span-2 md:col-span-3">
				{/* On a phone the name would run into the drill. */}
				<Logo variant="mark" className="h-9 md:hidden" />
				<Logo className="hidden h-9 md:block" />
			</div>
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
