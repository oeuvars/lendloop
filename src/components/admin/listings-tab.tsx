"use client";

import { useMutation, usePaginatedQuery } from "convex/react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RecordList } from "@/components/ui/record-list";
import { SkeletonRows } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { APP_ROUTES } from "@/lib/routes/constants";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { ADMIN_PAGE_SIZES } from "./constants";
import { ListingAdminRow } from "./listing-admin-row";
import { LoadMore } from "./load-more";

export function ListingsTab() {
	const { results, status, loadMore } = usePaginatedQuery(
		api.tools.list,
		{},
		{ initialNumItems: ADMIN_PAGE_SIZES.LISTINGS },
	);
	const removeListing = useMutation(api.admin.removeListing);
	const viewRef = useRef<HTMLDivElement>(null);
	const removal = useRef<{ toolId: Id<"tools">; position: number } | null>(null);

	useEffect(() => {
		const pending = removal.current;
		if (!pending || results.some((tool) => tool.toolId === pending.toolId)) return;
		removal.current = null;

		// The row and its button are gone, so focus moves to the row now in that place.
		const rows = viewRef.current?.querySelectorAll<HTMLElement>('[data-slot="record-row"]') ?? [];
		(rows[Math.min(pending.position, rows.length - 1)] ?? viewRef.current)?.focus();
	}, [results]);

	if (status === "LoadingFirstPage") return <SkeletonRows label="Loading listings" />;

	return (
		<div ref={viewRef} tabIndex={-1}>
			{results.length === 0 && status === "Exhausted" ? (
				<EmptyState
					title="No listed tools"
					action={
						<Button asChild>
							<Link href={APP_ROUTES.LISTINGS}>List a tool</Link>
						</Button>
					}
				>
					Tools appear here once neighbors list them.
				</EmptyState>
			) : (
				<RecordList>
					{results.map((tool, position) => (
						<ListingAdminRow
							key={tool.toolId}
							tool={tool}
							onRemove={async () => {
								removal.current = { toolId: tool.toolId, position };
								await removeListing({ toolId: tool.toolId }).catch((error: unknown) => {
									// The row stays, so no focus is owed if it leaves later for another reason.
									removal.current = null;
									throw error;
								});
								toast.message(`${tool.name} removed.`);
							}}
						/>
					))}
				</RecordList>
			)}
			<LoadMore status={status} onLoadMore={() => loadMore(ADMIN_PAGE_SIZES.LISTINGS)} />
		</div>
	);
}
