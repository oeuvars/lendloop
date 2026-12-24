"use client";

import { usePaginatedQuery } from "convex/react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RecordList, RecordRow } from "@/components/ui/record-list";
import { SkeletonRows } from "@/components/ui/skeleton";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { neighborNames } from "@/lib/neighbors";
import { APP_ROUTES } from "@/lib/routes/constants";
import { tools } from "@/lib/tools";
import { CONDITION_DISPLAY, TOOL_BROWSE } from "@/lib/tools/constants";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import type { ToolCategory } from "../../../shared/types";
import { ToolStatus } from "./tool-status";

/** Listed tools, a page at a time. */
export function ToolList({ category }: { category?: ToolCategory }) {
	const { results, status, loadMore } = usePaginatedQuery(
		api.tools.list,
		category ? { category } : {},
		{ initialNumItems: TOOL_BROWSE.PAGE_SIZE },
	);
	const listRef = useRef<HTMLUListElement>(null);
	const loadMoreRef = useRef<HTMLButtonElement>(null);
	/** The last row shown when more were asked for. */
	const resumeAfterRef = useRef<Id<"tools"> | null>(null);

	// The new rows arrive above the button, so focus moves to the first of them.
	useEffect(() => {
		const resumeAfter = resumeAfterRef.current;
		if (!resumeAfter || status === "LoadingMore") return;
		resumeAfterRef.current = null;

		const focused = document.activeElement;
		if (focused !== loadMoreRef.current && focused !== document.body) return;

		const position = results.findIndex((tool) => tool.toolId === resumeAfter);
		const rows = listRef.current;
		const row = rows?.children[position + 1] ?? rows?.lastElementChild;
		row?.querySelector("a")?.focus({ preventScroll: true });
	}, [results, status]);

	if (status === "LoadingFirstPage") return <SkeletonRows label="Loading tools" className="mt-6" />;

	if (status === "Exhausted" && results.length === 0) {
		return category ? (
			<EmptyState
				className="mt-8"
				title={`Nothing in ${CATEGORY_DISPLAY.NAMES[category]} yet`}
				action={
					<Button asChild variant="secondary">
						<Link href={tools.browsePath()}>See all tools</Link>
					</Button>
				}
			>
				Other categories may have what you need.
			</EmptyState>
		) : (
			<EmptyState
				className="mt-8"
				title="No tools listed yet"
				action={
					<Button asChild>
						<Link href={APP_ROUTES.LISTINGS}>List a tool</Link>
					</Button>
				}
			>
				List one and your neighbors can ask to borrow it.
			</EmptyState>
		);
	}

	return (
		<div className="mt-6">
			<RecordList ref={listRef}>
				{results.map((tool) => (
					<RecordRow
						key={tool.toolId}
						href={tools.pathTo(tool.toolId)}
						title={tool.name}
						details={
							<>
								<span>{CATEGORY_DISPLAY.NAMES[tool.category]}</span>
								<span>{CONDITION_DISPLAY.NAMES[tool.condition]}</span>
								<span>{neighborNames.describe(tool.lender)}</span>
								{tool.lender.isTrustedLender && <span>Trusted Lender</span>}
								{tool.isOwn && <span>Your tool</span>}
							</>
						}
						status={<ToolStatus isOnLoan={tool.isOnLoan} />}
					/>
				))}
			</RecordList>
			{(status === "CanLoadMore" || status === "LoadingMore") && (
				<Button
					ref={loadMoreRef}
					type="button"
					variant="secondary"
					className="mt-6"
					isPending={status === "LoadingMore"}
					onClick={() => {
						resumeAfterRef.current = results.at(-1)?.toolId ?? null;
						loadMore(TOOL_BROWSE.PAGE_SIZE);
					}}
				>
					Load more
				</Button>
			)}
		</div>
	);
}
