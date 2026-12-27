"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { classNames } from "@/components/ui/class-names";
import { SpecularButton } from "@/components/ui/specular-button";
import { WholeToolPicture } from "@/components/ui/tool/whole-tool-picture";
import { neighborNames } from "@/lib/neighbors";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import { LISTING_OFFER } from "@/lib/tools/constants";
import { LOAN_POLICY } from "../../../../shared/constants";
import { AlsoFree } from "./also-free";
import { HOME_COUNTS, HOME_PICTURE_SIZES, HOME_WORDS } from "./constants";
import { FullPane } from "./full-pane";
import { HomeHead } from "./home-head";
import { LendOffer } from "./lend-offer";
import { OfferPlaceholder } from "./offer-placeholder";
import type { FreeToday } from "./types";

/** The headline of the offer, what there is to know under it, and the ways on. */
function headlineOf({ tools, hasNeighborTools }: FreeToday) {
	const [first] = tools;
	// The no-break space keeps the words after the comma together.
	if (first) return `${first.name}, free\u00a0today.`;

	return hasNeighborTools ? HOME_WORDS.NONE_FREE : HOME_WORDS.NONE_LISTED;
}

/** The first free tool of the day, or what there is to do without one. */
function Offer({ date, free }: { date: string; free: FreeToday }) {
	const [first] = free.tools;
	const textClasses = "mt-5.5 max-w-104 text-balance wrap-anywhere text-lead";
	const buttonsClasses = "mt-7 flex flex-wrap gap-2.5";

	return (
		<>
			<HomeHead date={date} headline={headlineOf(free)} />
			{/* In a very wide window the picture ends where the categories under it do. */}
			{first && (
				<WholeToolPicture
					tool={first}
					sizes={HOME_PICTURE_SIZES.OFFER}
					className="mt-4 h-50 w-full @min-[40rem]/pane:absolute @min-[40rem]/pane:top-10 @min-[40rem]/pane:right-[max(3.5rem,100%-122.5rem)] @min-[40rem]/pane:mt-0 @min-[40rem]/pane:h-68 @min-[40rem]/pane:w-[38cqi] @min-[40rem]/pane:justify-items-end @min-[64rem]/pane:h-87.5 @min-[64rem]/pane:w-[min(35rem,40cqi)]"
				/>
			)}
			{first ? (
				<>
					<p className={textClasses}>
						Ask <span className="inline-block">{neighborNames.describe(first.lender)}</span>
						{` for the days you need, up to ${LOAN_POLICY.MAX_RANGE_DAYS} at a time.`}
					</p>
					<div className={buttonsClasses}>
						<SpecularButton href={paths.tool(first.toolId)}>{HOME_WORDS.PICK_DAYS}</SpecularButton>
						<Button asChild variant="secondary">
							<Link href={APP_ROUTES.TOOLS}>{HOME_WORDS.BROWSE}</Link>
						</Button>
					</div>
				</>
			) : (
				<>
					<p className={textClasses}>
						{free.hasNeighborTools ? HOME_WORDS.LATER_DAY : LISTING_OFFER.INVITATION}
					</p>
					<div className={buttonsClasses}>
						<SpecularButton href={free.hasNeighborTools ? APP_ROUTES.TOOLS : APP_ROUTES.LISTING_NEW}>
							{free.hasNeighborTools ? HOME_WORDS.BROWSE : HOME_WORDS.LIST_A_TOOL}
						</SpecularButton>
					</div>
				</>
			)}
		</>
	);
}

/**
 * Home of a person with nothing open: a tool to borrow today, the other free ones, and what they could
 * lend. `failure` stands in place of all that the free tools give, and the categories stay.
 */
export function OfferLayout({
	date,
	free,
	failure,
}: {
	date: string;
	free: FreeToday | undefined;
	failure?: ReactNode;
}) {
	const alsoFree = free?.tools.slice(1, 1 + HOME_COUNTS.ALSO_FREE_ROWS) ?? [];
	const hasPicture = !failure && (!free || free.tools.length > 0);

	return (
		<FullPane>
			<div
				className={classNames(
					"relative px-6 pt-3 pb-8 @min-[40rem]/pane:p-10",
					// The text column ends before the box of the picture, and the block is high enough for it.
					hasPicture &&
						"@min-[40rem]/pane:min-h-88 @min-[40rem]/pane:pr-[calc(38cqi+5rem)] @min-[64rem]/pane:min-h-107.5 @min-[64rem]/pane:pr-[calc(min(35rem,40cqi)+5rem)]",
				)}
			>
				{failure ? (
					<>
						<p className="mb-6 text-data leading-6 text-ink-muted">{date}</p>
						{failure}
					</>
				) : free ? (
					<Offer date={date} free={free} />
				) : (
					<OfferPlaceholder date={date} />
				)}
			</div>
			{/* Two halves once there are other tools to stand beside the categories. */}
			<div
				className={classNames(
					"grid grow content-start border-t",
					alsoFree.length > 0 &&
						"@min-[75rem]/pane:grid-cols-[min(50%,60rem)_minmax(0,1fr)] @min-[75rem]/pane:content-stretch",
				)}
			>
				{alsoFree.length > 0 && <AlsoFree tools={alsoFree} />}
				<LendOffer />
			</div>
		</FullPane>
	);
}
