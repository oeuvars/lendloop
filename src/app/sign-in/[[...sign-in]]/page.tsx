import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CLERK_LOCALIZATION } from "@/components/providers/constants";
import { Logo } from "@/components/ui/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeScope } from "@/components/ui/theme-scope";
import { RenderPicture } from "@/components/ui/tool/render-picture";
import { toolRenders } from "@/lib/renders";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";
import { SignInArtwork } from "./sign-in-artwork";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
	const render = toolRenders.find("Tape measure");
	const { titleCombined, subtitleCombined } = CLERK_LOCALIZATION.signIn.start;

	// Has the measures of Clerk's first step, so that nothing moves when the form takes its place.
	const placeholder = (
		<div className="flex flex-col gap-6 lg:gap-12">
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
				<Skeleton className="mt-1 h-11 w-27.5 rounded-panel lg:mt-0" />
			</div>
		</div>
	);

	return (
		// The left column is as wide as the sidebar and the list of the signed-in pages together.
		<ThemeScope
			theme="light"
			className="desk-type relative flex min-h-dvh flex-col [--poster:calc(var(--spacing-sidebar)+var(--spacing-list))] lg:grid lg:grid-cols-[var(--poster)_minmax(0,1fr)]"
		>
			<header className="relative flex h-116 flex-col justify-between overflow-hidden px-6 pt-1.5 pb-8 lg:sticky lg:top-0 lg:h-dvh lg:px-8 lg:pt-3.5">
				{/* 44px high around a 32px logo, which the padding above allows for. */}
				<div className="relative z-1 flex items-center justify-between gap-4">
					<Link href={PUBLIC_ROUTES.HOME} className="flex min-h-11 items-center self-start">
						<Logo />
					</Link>
					<span aria-hidden="true" className="hidden text-data-small text-ink-muted lg:inline">
						Fig. 01 · LL-DRL
					</span>
				</div>
				<SignInArtwork />
				<p className="relative z-1 text-display-2 lg:text-display-1">
					Borrow
					<br />
					tools.
					<br />
					Lend
					<br />
					yours.
				</p>
			</header>
			<main className="grow bg-surface-raised px-6 pt-6 pb-8 lg:p-10">
				<div className="relative z-1 w-full sm:max-w-85">
					<Suspense fallback={placeholder}>
						<SignInForm placeholder={placeholder} />
					</Suspense>
				</div>
			</main>
			{/*
			  One picture for both layouts: it lies over the poster on a narrow screen and over the form's column
			  on a wide one, and this box cuts it off there, whatever its shape. It comes last to lie over the
			  fill of the sheet, and what has `z-1` lies over it.
			*/}
			{render && (
				<div className="pointer-events-none absolute inset-x-0 top-0 h-116 overflow-hidden lg:bottom-0 lg:left-(--poster) lg:h-auto">
					{/* Keep the whole tape measure inside the screen, beside the form on wide windows and clear of it below. */}
					<RenderPicture
						render={render}
						sizes="(min-width: 90rem) 36rem, (min-width: 64rem) 24rem, 12.5rem"
						className="absolute top-4 right-3 w-[min(12.5rem,50vw)] max-w-none lg:top-auto lg:right-8 lg:bottom-8 lg:w-[min(22rem,calc(100%-3rem),calc(100dvh-28rem))] min-[88rem]:top-1/2 min-[88rem]:right-10 min-[88rem]:bottom-auto min-[88rem]:w-[min(36rem,calc(100%-26.5rem),calc(100dvh-6rem))] min-[88rem]:-translate-y-1/2"
					/>
				</div>
			)}
		</ThemeScope>
	);
}
