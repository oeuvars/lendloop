"use client";

import { Suspense, type ReactNode } from "react";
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
	children,
}: {
	/** The `h1` of the page. Without it the children bring their own. */
	title?: string;
	/** A few words at the right of the title, for example how the rows are ordered. */
	note?: ReactNode;
	/** Said while the account opens. */
	loadingLabel?: string;
	children: ReactNode;
}) {
	const { holdMainId } = useDeskFrame();
	const isPending = useIsAccountPending();
	const placeholder = <SkeletonRows label={loadingLabel} />;

	return (
		<>
			<PhoneBar isRaised />
			<RaisedPane as="main" ref={holdMainId}>
				<PlaceChips className="-mx-6 mb-4 px-6 pane-wide:-mx-10 pane-wide:px-10 lg:hidden" />
				{title && (
					<div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pane-wide:mb-10">
						<Heading className="text-display-2">{title}</Heading>
						{note && <p className="text-small text-ink-muted">{note}</p>}
					</div>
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
