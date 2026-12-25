"use client";

import Link from "next/link";
import AppError from "@/app/(app)/error";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { EmptyHand } from "@/components/ui/logo";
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
				{/* It stands on the bottom edge of the page, as it does on the 404 page. */}
				<EmptyHand className="pointer-events-none absolute right-4 bottom-0 h-[45svh] md:right-8 md:h-[min(50svh,45vw)]" />
			</>
		);
	}

	return <AppError error={error} retry={retry} />;
}
