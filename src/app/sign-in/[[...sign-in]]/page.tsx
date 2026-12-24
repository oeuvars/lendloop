import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NAVIGATION } from "@/components/ui/constants";
import { RegistrationFrame } from "@/components/ui/registration-marks";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeScope } from "@/components/ui/theme-scope";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
	// As wide as Clerk's box, which leaves 40px of a narrow screen around itself.
	const placeholder = (
		<div role="status">
			<span className="sr-only">Loading sign-in</span>
			<Skeleton className="h-112 w-[min(25rem,calc(100vw-2.5rem))] rounded-panel" />
		</div>
	);

	return (
		<ThemeScope theme="light" className="flex min-h-dvh flex-col">
			<header className="flex h-14 items-center border-b px-4 md:px-8">
				<Link href={PUBLIC_ROUTES.HOME} className="flex min-h-11 items-center text-heading">
					{NAVIGATION.WORDMARK}
				</Link>
			</header>
			<main className="flex grow flex-col items-center px-2 py-10 md:px-8 md:py-14">
				<h1 className="text-center text-display-2">
					Borrow tools.
					<br />
					Lend yours.
				</h1>
				{/*
				  The frame takes its size from Clerk's card, so the marks follow it from step to step.
				  The side padding and the page's add up to the 40px that Clerk's box leaves.
				*/}
				<RegistrationFrame className="mt-8 px-3 md:px-6">
					<Suspense fallback={placeholder}>
						<SignIn withSignUp fallback={placeholder} />
					</Suspense>
				</RegistrationFrame>
			</main>
		</ThemeScope>
	);
}
