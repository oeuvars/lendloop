"use client";

import Link from "next/link";
import { PANE_FAILURE } from "@/components/shell/constants";
import { PageHeader } from "@/components/shell/page-header";
import { PaneFailure } from "@/components/shell/pane-boundary";
import { Button } from "@/components/ui/button";
import { EmptyLoop } from "@/components/ui/logo";
import { errorMessages } from "@/lib/errors";
import { APP_ROUTES } from "@/lib/routes/constants";

export default function ToolError({ error, retry }: { error: unknown; retry: () => void }) {
	const code = errorMessages.codeOf(error);

	// A malformed id fails argument validation, which arrives without a code.
	if (code === null || code === "NOT_FOUND") {
		return (
			<>
				<PageHeader
					title="Tool not found"
					actions={
						<Button asChild variant="secondary">
							<Link href={APP_ROUTES.TOOLS}>See all tools</Link>
						</Button>
					}
				>
					It may have been removed, or the link may be wrong.
				</PageHeader>
				{/* In the corner of the page, as on the 404 page. */}
				<EmptyLoop className="pointer-events-none absolute right-4 bottom-8 h-[38svh] md:right-8 md:bottom-12 md:h-[min(46svh,42vw)]" />
			</>
		);
	}

	return <PaneFailure title={PANE_FAILURE.PAGE_TITLE} error={error} retry={retry} />;
}
