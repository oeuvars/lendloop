import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyLoop } from "@/components/ui/logo";
import { LogoBar } from "@/components/ui/logo-bar";
import { VoltLabel } from "@/components/ui/volt-label";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";

export const metadata: Metadata = { title: "Page not found" };

/** Any address without a page, beside the carabiner of the logo. */
export default function NotFound() {
	return (
		<div className="flex min-h-dvh flex-col">
			<LogoBar href={PUBLIC_ROUTES.HOME} />
			<main className="flex grow flex-col justify-between gap-x-8 gap-y-12 overflow-clip px-4 pt-10 md:flex-row md:px-8 md:pt-14">
				{/* Keeps the width of its words beside the drawing, which gives way instead. */}
				<div className="flex flex-col items-start md:shrink-0">
					<p className="text-display-2">
						<VoltLabel unit="not found" className="whitespace-nowrap">
							404
						</VoltLabel>
					</p>
					<h1 className="mt-8 text-display-1 md:mt-auto">
						This page <br />
						is not here
					</h1>
					{/* On a phone it takes 8px of the page's right padding, or one word stands alone on a second line. */}
					<p className="mt-6 max-w-96 text-small max-md:-mr-2">
						The address may have a typo, or the page was taken down.
					</p>
					<Button asChild hasArrow className="mt-8 md:mb-12">
						<Link href={PUBLIC_ROUTES.HOME}>Go to the homepage</Link>
					</Button>
				</div>
				<EmptyLoop className="mb-8 h-[38svh] self-end md:mb-12 md:h-[min(72svh,54vw)]" />
			</main>
		</div>
	);
}
