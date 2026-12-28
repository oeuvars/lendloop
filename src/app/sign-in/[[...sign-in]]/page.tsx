import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CLERK_LOCALIZATION } from "@/components/providers/constants";
import { Logo } from "@/components/ui/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeScope } from "@/components/ui/theme-scope";
import { toolRenders } from "@/lib/renders";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";
import { SignInArtwork } from "./sign-in-artwork";
import { SignInForm } from "./sign-in-form";
import {
	SignInLoanRuler,
	SignInMobileBackLink,
	SignInMobileTape,
	SignInSteps,
	SignInTapeSpecimen,
	SignInTopBar,
} from "./sign-in-guide";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
	const render = toolRenders.find("Tape measure");
	const { titleCombined, subtitleCombined } = CLERK_LOCALIZATION.signIn.start;

	// Has the measures of Clerk's first step, so that nothing moves when the form takes its place.
	const placeholder = (
		<div className="flex flex-col gap-5 sm:gap-6 lg:gap-12">
			<span role="status" className="sr-only">
				Loading sign-in
			</span>
			<div>
				<h1 className="text-title lg:text-display-2">{titleCombined}</h1>
				<p className="mt-1 text-small text-ink-muted lg:mt-4">{subtitleCombined}</p>
			</div>
			<div className="flex flex-col gap-4 lg:gap-5">
				<Skeleton className="h-11 rounded-panel" />
				{/* The line that says "or". */}
				<div className="h-5.25" />
				{/* The margin is the height of the label and the space under it. */}
				<Skeleton className="mt-6.75 h-11 rounded-panel" />
				<Skeleton className="mt-1 h-11 w-full rounded-panel sm:w-27.5 lg:mt-0" />
			</div>
		</div>
	);

	return (
		// The left column is as wide as the sidebar and the list of the signed-in pages together.
		<ThemeScope
			theme="light"
			className="desk-type relative flex min-h-dvh flex-col [--poster:calc(var(--spacing-sidebar)+var(--spacing-list))] lg:grid lg:grid-cols-[var(--poster)_minmax(0,1fr)]"
		>
			<header className="relative flex flex-col justify-between overflow-hidden px-5 pt-1.5 pb-3 sm:px-6 sm:pb-4 lg:sticky lg:top-0 lg:h-dvh lg:px-8 lg:pt-3.5 lg:pb-8">
				{/* 44px high around a 28px/32px logo, which the padding above allows for. */}
				<div className="relative z-1 flex items-center justify-between gap-4 border-b border-ink/10 pb-1.5 lg:border-b-0 lg:pb-0">
					<Link href={PUBLIC_ROUTES.HOME} className="flex min-h-11 items-center self-start">
						<Logo variant="mark" className="h-7 lg:h-8" />
					</Link>
					<SignInMobileBackLink />
					<span aria-hidden="true" className="hidden text-data-small text-ink-muted lg:inline">
						Fig. 01 · LL-DRL
					</span>
				</div>
				<SignInArtwork />
				<div className="relative z-1 flex items-center justify-between gap-3 pt-2.5 sm:gap-6 sm:pt-3 lg:block lg:pt-0">
					<p className="min-w-0 font-title text-[clamp(1.5rem,7.2vw,2.5rem)] leading-[1.03] tracking-[-0.03em] text-ink lg:text-display-1">
						<span className="whitespace-nowrap lg:whitespace-normal">
							Borrow <br className="hidden lg:inline" />
							tools.
						</span>
						<br />
						<span className="whitespace-nowrap lg:whitespace-normal">
							Lend <br className="hidden lg:inline" />
							yours.
						</span>
					</p>
					{render && <SignInMobileTape render={render} />}
				</div>
			</header>

			<main className="flex grow flex-col justify-between gap-8 border-t border-ink/10 bg-surface-raised px-5 pt-5 pb-8 sm:px-6 sm:pt-6 lg:min-h-dvh lg:gap-0 lg:border-t-0 lg:border-l lg:border-ink/10 lg:px-10 lg:pt-3.5 lg:pb-6.5">
				<SignInTopBar />

				<div className="flex flex-1 flex-col gap-10 lg:min-h-0 lg:pt-9 min-[82rem]:flex-row min-[82rem]:items-start min-[82rem]:justify-between min-[82rem]:gap-8">
					<div className="relative z-1 flex w-full flex-col justify-between gap-7 sm:max-w-85 sm:gap-8 lg:pb-6 min-[82rem]:h-full min-[82rem]:shrink-0">
						<Suspense fallback={placeholder}>
							<SignInForm placeholder={placeholder} />
						</Suspense>
						<SignInSteps />
					</div>

					{render && <SignInTapeSpecimen render={render} />}
				</div>

				<div className="hidden sm:block">
					<SignInLoanRuler />
				</div>
			</main>
		</ThemeScope>
	);
}
