"use client";

import Link from "next/link";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Subheading } from "@/components/ui/heading";
import { ToolPicture } from "@/components/ui/tool/tool-picture";
import { neighborNames } from "@/lib/neighbors";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import type { ToolSummary } from "../../../../shared/types";
import { HOME_COUNTS, HOME_WORDS } from "./constants";
import { FreeTodayPlaceholder } from "./free-today-placeholder";
import type { FreeToday } from "./types";

/** One tool that can be borrowed today, as one link. */
function FreeToolRow({ tool }: { tool: ToolSummary }) {
	return (
		<li className="min-w-0 border-t">
			<Link
				href={paths.tool(tool.toolId)}
				className="group -mx-2 grid min-h-26 grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-4.5 rounded-panel px-2 transition-[background-color] duration-100 ease-out hover:bg-ground/45"
			>
				<ToolPicture tool={tool} aria-hidden="true" className="h-19.5 w-26 text-ink-muted [&_path]:[vector-effect:non-scaling-stroke]" />
				<span className="grid min-w-0 gap-1 py-3 wrap-anywhere">
					<span className="text-heading underline-offset-4 group-hover:underline">{tool.name}</span>
					<span className="text-data-small text-ink-muted">{neighborNames.describe(tool.lender)}</span>
				</span>
			</Link>
		</li>
	);
}

/** What says that there is no tool to borrow today. */
function NothingFree({ hasNeighborTools }: { hasNeighborTools: boolean }) {
	return (
		<div className="mt-4.5 mb-5.5 max-w-104 border-t pt-5">
			{hasNeighborTools ? (
				<>
					<p className="text-pretty text-heading">{HOME_WORDS.NONE_FREE}</p>
					<p className="mt-2 text-pretty text-body text-ink-muted">{HOME_WORDS.LATER_DAY}</p>
				</>
			) : (
				<p className="text-pretty text-heading">{HOME_WORDS.NONE_LISTED}</p>
			)}
		</div>
	);
}

/** The side of the day: a few tools that can be borrowed today, and how many there are. */
export function FreeTodaySide({ free }: { free: FreeToday | undefined }) {
	const titleId = useId();
	const tools = free?.tools ?? [];
	const count = `${tools.length}${free?.isComplete ? "" : "+"}`;
	const canList = free && !free.hasNeighborTools;

	return (
		<section data-slot="free-today" aria-labelledby={titleId} className="@container">
			<div className="flex items-baseline justify-between gap-4">
				<Subheading id={titleId} className="text-title">
					{HOME_WORDS.FREE_TITLE}
				</Subheading>
				{tools.length > 0 && (
					<p className="text-data-small text-ink-muted">
						{count === "1" ? HOME_WORDS.TOOL_ONE : `${count} tools`}
					</p>
				)}
			</div>
			{!free && <FreeTodayPlaceholder isAnnounced />}
			{tools.length > 0 && (
				<ul className="mt-4.5 grid max-w-5xl gap-x-8 @min-[36rem]:grid-cols-2 @min-[56rem]:grid-cols-3">
					{tools.slice(0, HOME_COUNTS.FREE_ROWS).map((tool) => (
						<FreeToolRow key={tool.toolId} tool={tool} />
					))}
				</ul>
			)}
			{free && (
				<>
					{tools.length === 0 && <NothingFree hasNeighborTools={free.hasNeighborTools} />}
					<div className="max-w-5xl border-t pt-5.5">
						<Button asChild variant="secondary">
							<Link href={canList ? APP_ROUTES.LISTING_NEW : APP_ROUTES.TOOLS}>
								{canList ? HOME_WORDS.LIST_A_TOOL : HOME_WORDS.BROWSE}
							</Link>
						</Button>
					</div>
				</>
			)}
		</section>
	);
}
