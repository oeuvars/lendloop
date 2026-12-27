"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { classNames } from "@/components/ui/class-names";
import { ArrowUpRightGlyph } from "@/components/ui/glyphs";
import { APP_ROUTES } from "@/lib/routes/constants";
import { HOME_LINKS } from "./constants";

/** The way in. It cross-fades into a link to the board once Clerk reports a signed-in person. */
export function SignInButton() {
	const { isSignedIn } = useAuth();
	const signedIn = Boolean(isSignedIn);
	const arrowClasses =
		"size-3.5 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-(--ease-ui) motion-safe:group-hover/button:translate-x-[1.5px] motion-safe:group-hover/button:-translate-y-[1.5px]";
	const layerClasses =
		"[grid-area:1/1] inline-flex items-center justify-center gap-2 sm:whitespace-nowrap transition-[opacity,filter,visibility] duration-200 ease-(--ease-ui) motion-reduce:blur-none motion-reduce:transition-[opacity,visibility]";

	return (
		<Button asChild className="pe-5.5 max-[22.5rem]:pe-4.5">
			<Link href={signedIn ? APP_ROUTES.HOME : HOME_LINKS.SIGN_IN}>
				{/* Both labels share one grid cell so the button keeps its width while cross-fading. */}
				<span className="grid place-items-center">
					<span
						aria-hidden={signedIn || undefined}
						className={classNames(
							layerClasses,
							signedIn ? "invisible opacity-0 motion-safe:blur-[2px]" : "opacity-100 motion-safe:blur-none",
						)}
					>
						Sign in to lend or borrow
						<ArrowUpRightGlyph className={arrowClasses} />
					</span>
					<span
						aria-hidden={!signedIn || undefined}
						className={classNames(
							layerClasses,
							signedIn ? "opacity-100 motion-safe:blur-none" : "invisible opacity-0 motion-safe:blur-[2px]",
						)}
					>
						Open the board
						<ArrowUpRightGlyph className={arrowClasses} />
					</span>
				</span>
			</Link>
		</Button>
	);
}
