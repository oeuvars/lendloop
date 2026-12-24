"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowUpRightGlyph } from "@/components/ui/glyphs";
import { APP_ROUTES } from "@/lib/routes/constants";
import { HOME_LINKS } from "./constants";

/** The way in. It turns into a link to the tools once Clerk reports a signed-in person. */
export function SignInButton() {
	const { isSignedIn } = useAuth();

	if (isSignedIn) {
		return (
			<Button asChild>
				<Link href={APP_ROUTES.TOOLS}>
					{/* The hidden label holds the button at the size it had. */}
					<span className="invisible inline-flex items-center gap-2">
						Sign in to lend or borrow
						<ArrowUpRightGlyph className="size-3.5" />
					</span>
					<span className="absolute inset-0 flex items-center justify-center gap-2">
						Open the board
						<ArrowUpRightGlyph className="size-3.5" />
					</span>
				</Link>
			</Button>
		);
	}

	return (
		<Button asChild hasArrow>
			<Link href={HOME_LINKS.SIGN_IN}>Sign in to lend or borrow</Link>
		</Button>
	);
}
