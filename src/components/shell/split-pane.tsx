"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { Suspense, useId, useOptimistic, useState, type ReactNode, type Ref, type RefObject } from "react";
import { classNames } from "@/components/ui/class-names";
import { DetailSkeleton, DetailSkeletonLabel } from "@/components/ui/detail/detail-skeleton";
import { Heading, HeadingLevel } from "@/components/ui/heading";
import { QueueSkeleton } from "@/components/ui/queue/queue-skeleton";
import { PANE_FAILURE } from "./constants";
import { useDeskFrame } from "./desk-frame";
import { EmptyListContext } from "./empty-list";
import { PaneBoundary } from "./pane-boundary";
import { useIsAccountPending } from "./pending-frame";
import { PhoneBar } from "./phone-bar";
import { PlaceChips } from "./place-chips";
import { RaisedPane } from "./raised-pane";
import { SkipLink } from "./skip-link";
import { useIsWide } from "./use-is-wide";
import { OpenedContext } from "./use-opened-id";
import { usePaneChange } from "./use-pane-change";

/**
 * The list and the opened thing side by side. A phone shows one of them, by whether the URL names
 * something. `list` and `opened` are what the two sides hold.
 */
function PaneColumns({
	title,
	isOpened,
	isEmptyList = false,
	action,
	list,
	opened,
	listRef,
	openedRef,
}: {
	title: string;
	isOpened: boolean;
	/** Set when the list has no rows, so the empty page fills the width on both phone and desktop. */
	isEmptyList?: boolean;
	action?: ReactNode;
	list: ReactNode;
	opened: ReactNode;
	listRef?: Ref<HTMLElement>;
	openedRef?: RefObject<HTMLDivElement | null>;
}) {
	const { holdMainId } = useDeskFrame();
	const titleId = useId();
	const openedPaneId = useId();

	return (
		<>
			<PhoneBar listTitle={isOpened ? title : undefined} isRaised={isOpened || isEmptyList} />
			{/*
			 * In a wide window both panes can hold a placeholder at once, and then only the list's one speaks.
			 * The words of the opened one are hidden and its status element stays, so they arrive in a region
			 * that is already there. A phone needs no rule, because the pane it hides is `display: none` and
			 * says nothing.
			 */}
			<main
				ref={holdMainId}
				data-slot="split-pane"
				tabIndex={-1}
				className={classNames(
					"flex min-w-0 grow flex-col focus-visible:outline-none lg:min-h-0 lg:flex-row",
					"lg:has-[[data-slot=queue-skeleton]]:**:data-[slot=detail-skeleton-label]:hidden",
				)}
			>
				<section
					ref={listRef}
					data-slot="list-pane"
					aria-labelledby={titleId}
					tabIndex={-1}
					className={classNames(
						"relative grow [--lift:var(--surface-raised)] focus-visible:outline-none lg:w-list lg:shrink-0 lg:grow-0 lg:overflow-y-auto lg:overscroll-contain lg:border-l",
						isEmptyList ? "hidden" : classNames(isOpened && "hidden", "lg:block"),
					)}
				>
					<SkipLink href={`#${openedPaneId}`} className="max-lg:hidden">
						Skip the list
					</SkipLink>
					<HeadingLevel level={isOpened || isEmptyList ? 2 : 1}>
						<div className="flex items-center justify-between gap-3 px-6 py-2 lg:h-16.75 lg:pt-1 lg:pb-0">
							<Heading id={titleId} className="min-w-0 text-title">
								{title}
							</Heading>
							{action}
						</div>
						{/* A phone hides the list once something is opened. */}
						{!isOpened && !isEmptyList && <PlaceChips className="px-6 pt-2 pb-1 lg:hidden" />}
						{list}
					</HeadingLevel>
				</section>
				<RaisedPane
					ref={openedRef}
					id={openedPaneId}
					className={classNames(!isOpened && !isEmptyList && "hidden lg:flex")}
				>
					<HeadingLevel level={isOpened || isEmptyList ? 1 : 2}>
						{!isOpened && isEmptyList && <PlaceChips className="mb-4 lg:hidden" />}
						{opened}
					</HeadingLevel>
				</RaisedPane>
			</main>
		</>
	);
}

/** The panes of the page in the URL. */
function RoutedSplitPane({
	title,
	loadingLabel,
	action,
	list,
	openedPlaceholder,
	children,
}: {
	title: string;
	loadingLabel: string;
	action?: ReactNode;
	list: ReactNode;
	openedPlaceholder: ReactNode;
	children: ReactNode;
}) {
	// Ahead of the URL while `useShowInstead` replaces what it names.
	const [openedId, showAhead] = useOptimistic(useSelectedLayoutSegment());
	const isPending = useIsAccountPending();
	const isWide = useIsWide();
	const [lastShownId, keepShown] = useState<string | null>(null);
	const [isListEmpty, setListEmpty] = useState(false);
	const { listRef, openedRef, focusOpenedPane, focusListLink } = usePaneChange({ openedId, lastShownId });
	const isOpened = openedId !== null;
	const isEmptyList = !isPending && isListEmpty && !isOpened;
	// A phone does not render the pane it hides until that pane has held something, so nothing in it runs.
	// From then on it stays, and so does what a person typed into one of its pages.
	const [hasHeld, setHasHeld] = useState(false);
	const isHolding = isOpened || isWide || isEmptyList;
	if (isHolding && !hasHeld) setHasHeld(true);
	const selection = { openedId, showAhead, lastShownId, keepShown, focusOpenedPane, focusListLink };
	const listPlaceholder = <QueueSkeleton label={loadingLabel} />;

	return (
		<PaneColumns
			title={title}
			isOpened={isOpened}
			isEmptyList={isEmptyList}
			listRef={listRef}
			openedRef={openedRef}
			// What the section passes in needs the profile, so none of it renders before the account is ready.
			action={isPending ? null : action}
			list={
				isPending ? (
					listPlaceholder
				) : (
					<EmptyListContext value={setListEmpty}>
						<OpenedContext value={{ ...selection, pane: "list" }}>
							<PaneBoundary title={PANE_FAILURE.LIST_TITLE} hasHeadingAbove className="px-6 pt-4">
								<Suspense fallback={listPlaceholder}>{list}</Suspense>
							</PaneBoundary>
						</OpenedContext>
					</EmptyListContext>
				)
			}
			opened={
				isPending ? (
					openedPlaceholder
				) : (
					(isHolding || hasHeld) && (
						<OpenedContext value={{ ...selection, pane: "opened" }}>
							<PaneBoundary title={PANE_FAILURE.PAGE_TITLE}>
								<Suspense fallback={openedPlaceholder}>{children}</Suspense>
							</PaneBoundary>
						</OpenedContext>
					)
				)
			}
		/>
	);
}

/**
 * A section with a list, rendered by the section's `layout.tsx` with the section's pages as children.
 * The segment under the layout is what is opened.
 */
export function SplitPane({
	title,
	loadingLabel,
	openedLoadingLabel = loadingLabel,
	action,
	list,
	openedPlaceholder = <DetailSkeleton />,
	children,
}: {
	/** Heads the list, and names it in the back link of a phone. */
	title: string;
	/** Said while the account opens, for example "Loading your loans". */
	loadingLabel: string;
	/**
	 * Said by the `DetailSkeleton` of the opened pane while the opened thing is on its way, for example
	 * "Loading the tool". A wide window keeps it quiet while the list has its placeholder too. Without it
	 * the opened pane says `loadingLabel`.
	 */
	openedLoadingLabel?: string;
	/** One control beside the title, for example a small button. */
	action?: ReactNode;
	list: ReactNode;
	/** Holds the place of the opened thing while it loads, in the shape of what the section opens. */
	openedPlaceholder?: ReactNode;
	/** The opened thing: the section's pages. */
	children: ReactNode;
}) {
	return (
		<DetailSkeletonLabel label={openedLoadingLabel}>
			{/* Only a route with an id is unknown while it prerenders, so the fallback has something opened. */}
			<Suspense
				fallback={
					<PaneColumns
						title={title}
						isOpened
						list={<QueueSkeleton label={loadingLabel} />}
						opened={openedPlaceholder}
					/>
				}
			>
				<RoutedSplitPane
					title={title}
					loadingLabel={loadingLabel}
					action={action}
					list={list}
					openedPlaceholder={openedPlaceholder}
				>
					{children}
				</RoutedSplitPane>
			</Suspense>
		</DetailSkeletonLabel>
	);
}
