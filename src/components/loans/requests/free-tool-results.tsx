"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { WholeToolPicture } from "@/components/ui/tool/whole-tool-picture";
import { booking } from "@/lib/booking";
import type { DateWriter } from "@/lib/dates/writer";
import { neighborNames } from "@/lib/neighbors";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import { api } from "../../../../convex/_generated/api";
import type { DateRange } from "../../../../shared/types";
import { EMPTY_REQUESTS } from "../constants";

/** Still placeholder in the shape of the heading and the five-column grid. */
function FreeToolsPlaceholder() {
	return (
		<div role="status" className="mt-2">
			<span className="sr-only">{EMPTY_REQUESTS.LOADING}</span>
			<div aria-hidden="true">
				<div className="flex items-baseline justify-between gap-4">
					<Skeleton className="h-5 w-72 max-w-full" />
					<Skeleton className="h-3.5 w-20" />
				</div>
				<div className="mt-4 grid grid-cols-2 gap-3 @min-[36rem]:grid-cols-3 @min-[48rem]:grid-cols-4 @min-[62rem]:grid-cols-5 @min-[40rem]:gap-4">
					{Array.from(Array(EMPTY_REQUESTS.PLACEHOLDER_CARDS).keys(), (index) => (
						<div key={index} className="min-h-48 rounded-panel bg-surface @min-[40rem]:min-h-56" />
					))}
				</div>
			</div>
		</div>
	);
}

/** The tools of other people free on every day in `range`, five cards to a row on a wide pane. */
export function FreeToolResults({ range, dates }: { range: DateRange; dates: DateWriter }) {
	const result = useQuery(api.tools.freeBetween, range);

	if (!result) return <FreeToolsPlaceholder />;

	const heading = booking.freeWindow.heading({
		count: result.tools.length,
		isComplete: result.isComplete,
		range,
		dates,
	});
	const total = `${result.tools.length}${result.isComplete ? "" : "+"}`;

	return (
		<section data-slot="free-tool-results" className="mt-2">
			<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
				<h2 className="text-heading font-title">{heading}</h2>
				{result.tools.length > 0 && (
					<Link
						href={APP_ROUTES.TOOLS}
						className="text-data-small text-ink-muted underline-offset-4 hover:text-ink hover:underline"
					>
						{`See all ${total}`}
					</Link>
				)}
			</div>
			{result.tools.length === 0 ? (
				<p className="mt-4 max-w-md text-body text-ink-muted">
					Try another day above, or{" "}
					<Link href={APP_ROUTES.TOOLS} className="text-ink underline underline-offset-4">
						browse all tools
					</Link>
					.
				</p>
			) : (
				<ul className="mt-4 grid grid-cols-2 gap-3 @min-[36rem]:grid-cols-3 @min-[48rem]:grid-cols-4 @min-[62rem]:grid-cols-5 @min-[40rem]:gap-4">
					{result.tools.map((tool) => (
						<li key={tool.toolId} className="min-w-0 scroll-mt-72">
							<Link
								href={paths.tool(tool.toolId, { range })}
								className="group flex h-full flex-col justify-between gap-3 rounded-panel border border-transparent bg-surface p-3.5 transition-[border-color,scale] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] hover:border-volt focus-visible:border-volt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-safe:active:scale-[0.985] motion-reduce:transition-[border-color] @min-[40rem]:p-4"
							>
								<WholeToolPicture
									tool={tool}
									sizes={EMPTY_REQUESTS.PICTURE_SIZES}
									className="h-24 w-full motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-(--ease-ui) motion-safe:group-hover:-translate-y-0.5 @min-[40rem]:h-32"
								/>
								<span className="flex items-end justify-between gap-2">
									<span className="grid min-w-0 gap-1">
										<span className="wrap-anywhere text-body font-title underline-offset-4 group-hover:underline">
											{tool.name}
										</span>
										<span className="wrap-anywhere text-data-small text-ink-muted">
											{neighborNames.describe(tool.lender)}
										</span>
									</span>
									<span
										aria-hidden="true"
										className="shrink-0 rounded-panel bg-volt px-3 py-1 text-data-small text-on-volt opacity-0 transition-[opacity,translate] duration-150 ease-(--ease-ui) group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 max-lg:hidden motion-safe:translate-y-1 motion-reduce:transition-opacity"
									>
										Ask
									</span>
								</span>
							</Link>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
