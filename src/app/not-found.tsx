import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyHand } from "@/components/ui/logo";
import { LogoBar } from "@/components/ui/logo-bar";
import { VoltLabel } from "@/components/ui/volt-label";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";

export const metadata: Metadata = { title: "Page not found" };

/** Any address without a page. The hand of the logo has no nut in it here. */
export default function NotFound() {
	return (
		<div className="flex min-h-dvh flex-col">
			<LogoBar href={PUBLIC_ROUTES.HOME} />
			<main className="flex grow flex-col justify-between gap-x-8 gap-y-12 overflow-clip px-4 pt-10 md:flex-row md:px-8 md:pt-14">
				<div className="flex flex-col items-start">
					<p className="text-display-2">
						<VoltLabel unit="not found" className="whitespace-nowrap">
							404
						</VoltLabel>
					</p>
					<h1 className="mt-8 text-display-1 md:mt-auto">
						This page <br />
						is not here
					</h1>
					<p className="mt-6 max-w-[40ch] text-small">
						The address may have a typo, or the page was taken down.
					</p>
					<Button asChild hasArrow className="mt-8 md:mb-12">
						<Link href={PUBLIC_ROUTES.HOME}>Go to the homepage</Link>
					</Button>
				</div>
				{/* It stands on the bottom edge of the page. */}
				<EmptyHand className="h-[45svh] self-end md:h-[min(78svh,58vw)]" />
			</main>
		</div>
	);
}
