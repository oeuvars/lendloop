"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { NothingListed } from "@/components/listings/nothing-listed";
import { Button } from "@/components/ui/button";
import { classNames } from "@/components/ui/class-names";
import { Heading, Subheading } from "@/components/ui/heading";
import { Skeleton } from "@/components/ui/skeleton";
import { WholeToolPicture } from "@/components/ui/tool/whole-tool-picture";
import { DayPhrases } from "@/lib/loans/day-phrases";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import { toolFacts } from "@/lib/tool-facts";
import { toolPictures } from "@/lib/tool-pictures";
import { api } from "../../../../convex/_generated/api";
import { LOAN_POLICY } from "../../../../shared/constants";
import type { Listing } from "../../../../shared/types";
import { EMPTY_INCOMING } from "../constants";

const phrases = new DayPhrases();

/** One checklist item with a text status for screen readers. */
function CheckItem({ isDone, label }: { isDone: boolean; label: string }) {
	return (
		<li className="flex items-center gap-2.5 text-body">
				<span
					aria-hidden="true"
					className={classNames(
						"size-2 shrink-0 rounded-full border transition-[background-color,border-color,scale] duration-150 ease-(--ease-ui) motion-reduce:transition-[background-color,border-color]",
						isDone ? "border-ink bg-ink motion-safe:scale-100" : "border-ink-muted bg-transparent motion-safe:scale-90",
					)}
				/>
				<span className="sr-only">{isDone ? "Done: " : "Missing: "}</span>
				<span className={classNames("transition-[color] duration-150 ease-(--ease-ui)", isDone ? "text-ink" : "text-ink-muted")}>{label}</span>
		</li>
	);
}

/** One listed tool with what neighbors see and the action that completes it. */
function ListingReadinessRow({ listing }: { listing: Listing }) {
	const hasPicture = toolPictures.of(listing) !== null;
	const hasDescription = listing.description.trim().length > 0;
	const isFree = listing.canRemove;
	const action = !hasPicture
		? { label: "Add a picture", variant: "primary" as const }
		: !hasDescription
			? { label: "Describe it", variant: "primary" as const }
			: { label: "Edit", variant: "secondary" as const };

	return (
		<li className="grid gap-4 border-t py-6 @min-[48rem]:grid-cols-[10rem_minmax(0,1fr)_16rem_auto] @min-[48rem]:items-center @min-[48rem]:gap-6">
			{hasPicture ? (
				<WholeToolPicture
					tool={listing}
					sizes={EMPTY_INCOMING.PICTURE_SIZES}
					className="h-24 w-40 @min-[48rem]:w-full"
				/>
			) : (
				<div
					aria-hidden="true"
					className="grid h-24 w-40 place-items-center rounded-panel border border-dashed text-data-small text-ink-muted @min-[48rem]:w-full"
				>
					{EMPTY_INCOMING.NO_PICTURE}
				</div>
			)}
			<div className="min-w-0">
				<h2 className="wrap-anywhere text-heading font-title">{listing.name}</h2>
				<p className="mt-1 text-data-small text-ink-muted">{toolFacts.summaryOf(listing)}</p>
			</div>
			<ul className="grid gap-1.5">
				<CheckItem isDone={hasPicture} label="Picture" />
				<CheckItem isDone={hasDescription} label="Description" />
				<CheckItem
					isDone={isFree}
					label={
						isFree
							? `Free for the next ${LOAN_POLICY.MAX_LEAD_DAYS} days`
							: "Booked or on loan"
					}
				/>
			</ul>
			<div className="flex @min-[48rem]:justify-end">
				<Button asChild variant={action.variant} size="small">
					<Link href={paths.listing(listing.toolId)}>{action.label}</Link>
				</Button>
			</div>
		</li>
	);
}

/** Still placeholder while the person's listings load. */
function IncomingEmptyPlaceholder() {
	return (
		<div role="status" className="grid gap-4">
			<span className="sr-only">{EMPTY_INCOMING.LOADING}</span>
			<div aria-hidden="true">
				<Skeleton className="h-10 w-80 max-w-full" />
				<Skeleton className="mt-3 h-4 w-96 max-w-full" />
				<div className="mt-8 border-b">
					{[0, 1, 2].map((index) => (
						<div key={index} className="flex items-center gap-6 border-t py-6">
							<Skeleton className="h-24 w-40 shrink-0" />
							<div className="grid grow gap-2">
								<Skeleton className="h-5 w-44 max-w-full" />
								<Skeleton className="h-3.5 w-32 max-w-full" />
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

/** Nobody has asked for a tool yet. Shows the person's listings and what is missing, or the categories. */
export function NoIncomingLoans({
	hasHeadingAbove = false,
}: {
	/** Set where a heading stands over the notice, as over a list. */
	hasHeadingAbove?: boolean;
}) {
	const listings = useQuery(api.tools.mine);

	if (hasHeadingAbove) {
		return <Subheading className="text-heading">{EMPTY_INCOMING.TITLE}</Subheading>;
	}

	if (!listings) return <IncomingEmptyPlaceholder />;

	const listed = listings.filter((listing) => listing.isListed);
	if (listed.length === 0) return <NothingListed />;

	const count = listed.length;
	const countWord = count === 1 ? "one" : phrases.inWords(count);

	return (
		<div data-slot="no-incoming-loans" className="@container flex flex-col">
			<div className="flex flex-wrap items-start justify-between gap-4 motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both]">
				<div className="min-w-0">
					<Heading className="text-display-2 [--display-2:min(3.5rem,11cqi)]">
						{EMPTY_INCOMING.TITLE}
					</Heading>
					<p className="mt-2.5 max-w-2xl text-pretty text-lead text-ink-muted">
						{count === 1
							? `Your ${countWord} tool is listed. This is what your neighbors see of it.`
							: `Your ${countWord} tools are listed. This is what your neighbors see of them.`}
					</p>
				</div>
				<Button asChild variant="secondary" size="small">
					<Link href={APP_ROUTES.LISTING_NEW}>List a tool</Link>
				</Button>
			</div>
			<ul className="mt-8 border-b motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_100ms_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both]">
				{listed.map((listing) => (
					<ListingReadinessRow key={listing.toolId} listing={listing} />
				))}
			</ul>
			<p className="mt-6 text-small text-ink-muted motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_200ms_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both]">
				{EMPTY_INCOMING.FOOTNOTE}
			</p>
		</div>
	);
}
