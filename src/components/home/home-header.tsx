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
	const signedIn = Boolean(isSignedIn);
	const labelClasses =
		"[grid-area:1/1] text-right transition-[opacity,filter,visibility] duration-200 ease-(--ease-ui) motion-reduce:blur-none motion-reduce:transition-[opacity,visibility]";

	return (
		<header className={classNames(PAGE_LAYOUT.GRID, "absolute inset-x-0 top-0 z-30 items-center pt-4")}>
			<div className="col-span-2 md:col-span-3">
				{/* On a phone the name would run into the drill. */}
				<Logo variant="mark" className="h-9 md:hidden" />
				<Logo className="hidden h-9 md:block" />
			</div>
			{/* A phone shows the sign-in button on the same screen. */}
			<Link
				href={signedIn ? APP_ROUTES.HOME : HOME_LINKS.SIGN_IN}
				className="hidden min-h-11 min-w-11 items-center justify-end justify-self-end text-data whitespace-nowrap underline-offset-4 hover:underline md:col-span-3 md:col-start-10 md:inline-flex"
			>
				<span className="grid justify-items-end">
					<span
						aria-hidden={signedIn || undefined}
						className={classNames(
							labelClasses,
							signedIn ? "invisible opacity-0 motion-safe:blur-[2px]" : "opacity-100 motion-safe:blur-none",
						)}
					>
						Sign in
					</span>
					<span
						aria-hidden={!signedIn || undefined}
						className={classNames(
							labelClasses,
							signedIn ? "opacity-100 motion-safe:blur-none" : "invisible opacity-0 motion-safe:blur-[2px]",
						)}
					>
						Open the board
					</span>
				</span>
			</Link>
		</header>
	);
}
