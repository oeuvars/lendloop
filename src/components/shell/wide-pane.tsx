"use client";

import { Suspense, type ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { Heading, HeadingLevel } from "@/components/ui/heading";
import { SkeletonRows } from "@/components/ui/skeleton";
import { ACCOUNT_PENDING, PANE_FAILURE } from "./constants";
import { useDeskFrame } from "./desk-frame";
import { PaneBoundary } from "./pane-boundary";
import { useIsAccountPending } from "./pending-frame";
import { PhoneBar } from "./phone-bar";
import { PlaceChips } from "./place-chips";
import { RaisedPane } from "./raised-pane";

/** A page that is one raised pane, with no list beside it. */
export function WidePane({
	title,
	note,
	loadingLabel = ACCOUNT_PENDING.LABEL,
	placeholder = <SkeletonRows label={loadingLabel} />,
	children,
}: {
	/** The `h1` of the page. Without it the children bring their own. */
	title?: string;
	/**
	 * A few words at the right of the title, for example how the rows are ordered, and under 64rem below the
	 * chips. It leaves while the pane holds an `EmptyPane` or a failure, so a page with nothing to order shows
	 * an `EmptyPane`.
	 */
	note?: ReactNode;
	/** Said while the account opens, over the rows that stand for the page then. */
	loadingLabel?: string;
	/** What stands for the page until it can show, in place of the rows. It says itself what is loading. */
	placeholder?: ReactNode;
	children: ReactNode;
}) {
	const { holdMainId } = useDeskFrame();
	const isPending = useIsAccountPending();
	// To both edges of the pane. Under a title they take a whole line of its row.
	const chips = (
		<PlaceChips
			className={classNames(
				"-mx-6 px-6 pane-wide:-mx-10 pane-wide:px-10 lg:hidden",
				title ? "-mt-1 basis-[calc(100%+3rem)] pane-wide:basis-[calc(100%+5rem)]" : "mb-4",
			)}
		/>
	);

	return (
		<>
			<PhoneBar isRaised />
			<RaisedPane as="main" ref={holdMainId} className="group/pane">
				{title ? (
					// Under 64rem the title, the chips and the note stand where a list of a `SplitPane` has them, so
					// the chips stay in place on the way between the two. The margins at the top undo the pane's padding.
					<div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-4 max-lg:-mt-1 max-lg:pane-wide:-mt-8 lg:mb-6 lg:gap-y-2 lg:pane-wide:mb-10">
						<Heading className="min-w-0 wrap-break-word text-title lg:text-display-2">{title}</Heading>
						{chips}
						{note && (
							<p className="text-small text-ink-muted group-has-[[data-slot=empty-pane],[data-slot=pane-failure]]/pane:hidden">
								{note}
							</p>
						)}
					</div>
				) : (
					chips
				)}
				<HeadingLevel level={title ? 2 : 1}>
					<PaneBoundary title={PANE_FAILURE.PAGE_TITLE}>
						<Suspense fallback={placeholder}>{isPending ? placeholder : children}</Suspense>
					</PaneBoundary>
				</HeadingLevel>
			</RaisedPane>
		</>
	);
}
